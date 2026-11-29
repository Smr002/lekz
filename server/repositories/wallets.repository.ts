import { and, asc, eq, isNull, or } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { wallets } from '../db/schema'

export type WalletRow = typeof wallets.$inferSelect
export type NewWallet = typeof wallets.$inferInsert
export type WalletPatch = Partial<Pick<WalletRow, 'name' | 'openingBalanceMinor' | 'archivedAt'>> & { serverSeq: number }

export async function insertWallets(rows: NewWallet[], executor: DbExecutor = useDb()): Promise<WalletRow[]> {
  return executor.insert(wallets).values(rows).returning()
}

/** Shared wallets plus the user's own private wallets; archived ones included. */
export async function listVisibleWallets(householdId: string, userId: string, executor: DbExecutor = useDb()) {
  return executor
    .select()
    .from(wallets)
    .where(
      and(
        eq(wallets.householdId, householdId),
        isNull(wallets.deletedAt),
        or(eq(wallets.isShared, true), eq(wallets.ownerId, userId)),
      ),
    )
    .orderBy(asc(wallets.createdAt))
}

export async function findWallet(householdId: string, walletId: string, executor: DbExecutor = useDb()) {
  const [wallet] = await executor
    .select()
    .from(wallets)
    .where(and(eq(wallets.householdId, householdId), eq(wallets.id, walletId), isNull(wallets.deletedAt)))
  return wallet
}

export async function updateWalletRow(
  householdId: string,
  walletId: string,
  patch: WalletPatch,
  executor: DbExecutor = useDb(),
) {
  const [wallet] = await executor
    .update(wallets)
    .set(patch)
    .where(and(eq(wallets.householdId, householdId), eq(wallets.id, walletId)))
    .returning()
  return wallet
}
