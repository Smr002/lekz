import { SYNC_PUSH_MAX_CHANGES } from '#shared/constants/sync'
import type { TransactionChange } from '#shared/schemas/transaction'
import type { PullResponse, PushResponse, PushResult, Synced } from '#shared/types/sync'
import type { TransactionDto } from '#shared/types/transaction'
import type { LocalTransaction } from '../db/lekz-db'
import { transactionRepository } from '../db/repositories/transactions.repository'
import { budgetRepository, categoryRepository, cursorRepository, rateRepository, walletRepository } from '../db/repositories/reference.repository'
import { apiErrorCode } from '../utils/api-error'

export interface SyncOutcome {
  /** Local changes the server refused and rolled back. */
  rejected: number
}

export function toLocalTransaction(householdId: string, row: Synced<TransactionDto>): LocalTransaction {
  const { deleted, serverSeq, ...fields } = row
  return { ...fields, householdId, serverSeq, deleted, dirty: 0 }
}

function toChange(row: LocalTransaction): TransactionChange {
  return {
    id: row.id,
    walletId: row.walletId,
    categoryId: row.categoryId,
    type: row.type,
    amountMinor: row.amountMinor,
    note: row.note,
    occurredOn: row.occurredOn,
    isPrivate: row.isPrivate,
    deleted: row.deleted,
  }
}

async function applyPushResult(householdId: string, result: PushResult): Promise<boolean> {
  if (result.transaction) await transactionRepository.put(toLocalTransaction(householdId, result.transaction))
  // Without a server row there is nothing to restore, so the local copy is dropped.
  else await transactionRepository.remove(result.id)
  return result.status === 'rejected'
}

async function pushDirty(householdId: string): Promise<SyncOutcome> {
  const dirty = await transactionRepository.listDirty(householdId)
  let rejected = 0
  for (let start = 0; start < dirty.length; start += SYNC_PUSH_MAX_CHANGES) {
    const batch = dirty.slice(start, start + SYNC_PUSH_MAX_CHANGES)
    const response = await $fetch<PushResponse>(`/api/households/${householdId}/sync/push`, {
      method: 'POST',
      body: { changes: batch.map(toChange) },
    })
    for (const result of response.results) if (await applyPushResult(householdId, result)) rejected++
  }
  return { rejected }
}

async function applyPull(householdId: string, response: PullResponse): Promise<void> {
  // A row with unsynced local edits wins until its push is answered.
  const dirtyIds = new Set((await transactionRepository.listDirty(householdId)).map((row) => row.id))
  const incoming = response.transactions.filter((row) => !dirtyIds.has(row.id))
  await transactionRepository.putMany(incoming.map((row) => toLocalTransaction(householdId, row)))
  await walletRepository.putMany(response.wallets.map((row) => ({ ...row, householdId })))
  await categoryRepository.putMany(response.categories.map((row) => ({ ...row, householdId })))
  await budgetRepository.putMany(response.budgets.map((row) => ({ ...row, householdId })))
  await rateRepository.putMany(response.rates.map((row) => ({ ...row, householdId })))
}

async function pullAll(householdId: string): Promise<void> {
  let cursor = await cursorRepository.get(householdId)
  for (;;) {
    const response = await $fetch<PullResponse>(`/api/households/${householdId}/sync/pull`, { query: { cursor } })
    await applyPull(householdId, response)
    cursor = response.nextCursor
    await cursorRepository.set(householdId, cursor)
    if (!response.hasMore) return
  }
}

/** The server forgot our cursor's tombstones: start over, keeping only unsynced local edits. */
async function resetForResync(householdId: string): Promise<void> {
  await transactionRepository.clearSynced(householdId)
  await walletRepository.clear(householdId)
  await categoryRepository.clear(householdId)
  await budgetRepository.clear(householdId)
  await rateRepository.clear(householdId)
  await cursorRepository.set(householdId, 0)
}

export async function syncHousehold(householdId: string): Promise<SyncOutcome> {
  const outcome = await pushDirty(householdId)
  try {
    await pullAll(householdId)
  } catch (error) {
    if (apiErrorCode(error) !== 'RESYNC_REQUIRED') throw error
    await resetForResync(householdId)
    await pullAll(householdId)
  }
  return outcome
}
