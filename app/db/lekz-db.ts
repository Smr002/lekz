import Dexie, { type EntityTable } from 'dexie'
import type { BudgetDto } from '#shared/types/budget'
import type { CategoryDto } from '#shared/types/category'
import type { HouseholdSummary } from '#shared/types/household'
import type { RateDto } from '#shared/types/rate'
import type { Synced } from '#shared/types/sync'
import type { TransactionDto } from '#shared/types/transaction'
import type { WalletDto } from '#shared/types/wallet'

/** `serverSeq` 0 means the server has never seen the row; `dirty` 1 means it has unsynced changes. */
export interface LocalTransaction extends TransactionDto {
  householdId: string
  serverSeq: number
  deleted: boolean
  dirty: 0 | 1
}
export type LocalWallet = Synced<WalletDto> & { householdId: string }
export type LocalCategory = Synced<CategoryDto> & { householdId: string }
export type LocalBudget = Synced<BudgetDto> & { householdId: string }
export type LocalRate = Synced<RateDto> & { householdId: string }
export type LocalHousehold = HouseholdSummary
export interface SyncCursor {
  householdId: string
  cursor: number
}
export interface MemoryEntry {
  householdId: string
  word: string
  categoryId: string
}
export interface SettingEntry {
  key: string
  value: string
}

export class LekzDb extends Dexie {
  transactions!: EntityTable<LocalTransaction, 'id'>
  wallets!: EntityTable<LocalWallet, 'id'>
  categories!: EntityTable<LocalCategory, 'id'>
  budgets!: EntityTable<LocalBudget, 'id'>
  rates!: EntityTable<LocalRate, 'id'>
  households!: EntityTable<LocalHousehold, 'id'>
  cursors!: EntityTable<SyncCursor, 'householdId'>
  memory!: EntityTable<MemoryEntry>
  settings!: EntityTable<SettingEntry, 'key'>

  constructor(userId: string) {
    super(`lekz-${userId}`)
    this.version(1).stores({
      transactions: 'id, householdId, [householdId+occurredOn], [householdId+dirty]',
      wallets: 'id, householdId',
      categories: 'id, householdId',
      households: 'id',
      cursors: 'householdId',
      memory: '[householdId+word]',
      settings: 'key',
    })
    this.version(2).stores({ budgets: 'id, householdId' })
    this.version(3).stores({ rates: 'id, householdId' })
  }
}

let opened: { userId: string; db: LekzDb } | null = null

/** One database per user, so people sharing a device never see each other's data. */
export function openDb(userId: string): LekzDb {
  if (opened?.userId === userId) return opened.db
  opened?.db.close()
  opened = { userId, db: new LekzDb(userId) }
  return opened.db
}

export function currentDb(): LekzDb {
  if (!opened) throw new Error('The local database is not open: sign in first')
  return opened.db
}

/** Called on sign out: local data of the previous user must not stay on the device. */
export async function closeAndDeleteDb(): Promise<void> {
  if (!opened) return
  const { db } = opened
  opened = null
  await db.delete()
}
