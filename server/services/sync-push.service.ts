import type { TransactionChange } from '#shared/schemas/transaction'
import type { PushResponse, PushResult } from '#shared/types/sync'
import { useDb, type DbTransaction } from '../db/client'
import { findCategory } from '../repositories/categories.repository'
import { reserveSeq } from '../repositories/households.repository'
import {
  findTransactionById,
  insertTransaction,
  updateTransactionRow,
  type TransactionRow,
} from '../repositories/transactions.repository'
import { findWallet } from '../repositories/wallets.repository'
import { requireMembership } from './membership.service'
import { toSyncedTransaction } from './sync-mappers'
import { decideChange, type ChangeContext } from './sync-rules'
import type { HouseholdRole } from '#shared/constants/roles'

interface PushScope {
  userId: string
  householdId: string
  role: HouseholdRole
  tx: DbTransaction
}

async function buildContext(scope: PushScope, change: TransactionChange, existing: TransactionRow | undefined): Promise<ChangeContext> {
  const { tx, householdId } = scope
  const wallet = await findWallet(householdId, existing?.walletId ?? change.walletId, tx)
  const category = change.categoryId ? await findCategory(householdId, change.categoryId, tx) : undefined
  return {
    role: scope.role,
    userId: scope.userId,
    householdId,
    change,
    existing: existing
      ? {
          householdId: existing.householdId,
          walletId: existing.walletId,
          createdBy: existing.createdBy,
          isPrivate: existing.isPrivate,
          deleted: existing.deletedAt !== null,
        }
      : null,
    wallet: wallet
      ? { isShared: wallet.isShared, ownerId: wallet.ownerId, archived: wallet.archivedAt !== null }
      : null,
    categoryKind: category?.kind ?? null,
  }
}

async function applyChange(scope: PushScope, change: TransactionChange, serverSeq: number): Promise<PushResult> {
  const { tx, userId, householdId } = scope
  const existing = await findTransactionById(change.id, tx)
  const decision = decideChange(await buildContext(scope, change, existing))

  if (decision.kind === 'reject') {
    // Send the server's version back only when this user is allowed to see it.
    const visible = existing && existing.householdId === householdId && decision.reason !== 'NOT_FOUND'
    return {
      id: change.id,
      status: 'rejected',
      reason: decision.reason,
      transaction: visible ? toSyncedTransaction(existing) : null,
    }
  }

  const fields = {
    categoryId: change.categoryId,
    type: change.type,
    amountMinor: change.amountMinor,
    note: change.note,
    occurredOn: change.occurredOn,
    serverSeq,
    updatedBy: userId,
  }
  let row: TransactionRow
  if (decision.kind === 'insert') {
    row = await insertTransaction(
      { ...fields, id: change.id, householdId, walletId: change.walletId, isPrivate: decision.isPrivate, createdBy: userId },
      tx,
    )
  } else if (decision.kind === 'update') {
    row = await updateTransactionRow(change.id, { ...fields, isPrivate: decision.isPrivate }, tx)
  } else {
    row = await updateTransactionRow(change.id, { serverSeq, updatedBy: userId, deletedAt: new Date() }, tx)
  }
  return { id: change.id, status: 'applied', transaction: toSyncedTransaction(row) }
}

/** Applies a batch atomically: one sequence block is reserved, then each change is judged on its own. */
export async function pushChanges(userId: string, householdId: string, changes: TransactionChange[]): Promise<PushResponse> {
  const role = await requireMembership(userId, householdId)
  return useDb().transaction(async (tx) => {
    const firstSeq = await reserveSeq(householdId, changes.length, tx)
    const results: PushResult[] = []
    for (const [index, change] of changes.entries()) {
      results.push(await applyChange({ userId, householdId, role, tx }, change, firstSeq + index))
    }
    return { results }
  })
}
