import { SYNC_PAGE_SIZE } from '#shared/constants/sync'
import type { PullResponse } from '#shared/types/sync'
import { listCategoriesForPull } from '../repositories/categories.repository'
import { findHouseholdById } from '../repositories/households.repository'
import { listTransactionsForPull } from '../repositories/transactions.repository'
import { listWalletsForPull } from '../repositories/wallets.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'
import { toSyncedCategory, toSyncedTransaction, toSyncedWallet } from './sync-mappers'

/**
 * Everything the user may see that changed after `cursor`.
 * The counter is read first and rows are capped at it, so a write that commits while we read
 * can never be skipped: it carries a higher sequence and arrives on the next pull.
 */
export async function pullChanges(userId: string, householdId: string, cursor: number): Promise<PullResponse> {
  await requireMembership(userId, householdId)
  const household = await findHouseholdById(householdId)
  if (!household) throw appError('NOT_FOUND')
  if (cursor < household.purgedThroughSeq) throw appError('RESYNC_REQUIRED')

  const maxSeq = household.changeSeq
  const [transactions, wallets, categories] = await Promise.all([
    listTransactionsForPull(householdId, userId, cursor, maxSeq, SYNC_PAGE_SIZE),
    listWalletsForPull(householdId, userId, cursor, maxSeq, SYNC_PAGE_SIZE),
    listCategoriesForPull(householdId, cursor, maxSeq, SYNC_PAGE_SIZE),
  ])

  // A table that filled its page may still have rows below maxSeq, so the cursor stops at its last row.
  const fullPages = [transactions, wallets, categories].filter((rows) => rows.length === SYNC_PAGE_SIZE)
  const hasMore = fullPages.length > 0
  const nextCursor = hasMore ? Math.min(...fullPages.map((rows) => rows[rows.length - 1]!.serverSeq)) : maxSeq

  return {
    transactions: transactions.map(toSyncedTransaction),
    wallets: wallets.map(toSyncedWallet),
    categories: categories.map(toSyncedCategory),
    nextCursor,
    hasMore,
  }
}
