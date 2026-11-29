import { and, isNotNull, lt, sql } from 'drizzle-orm'
import { TOMBSTONE_RETENTION_DAYS } from '#shared/constants/limits'
import { useDb, type DbTransaction } from '../db/client'
import { budgets, exchangeRates, households, transactions } from '../db/schema'

const MS_PER_DAY = 86_400_000

type PurgedRow = { householdId: string; serverSeq: number }

/**
 * Removes tombstones older than the retention period and records the highest purged sequence per household.
 * A client whose cursor is below that floor is told to resync instead of silently missing a deletion.
 * Wallets and categories are never hard-deleted: other rows still point at them.
 */
export async function purgeTombstones(now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - TOMBSTONE_RETENTION_DAYS * MS_PER_DAY)
  return useDb().transaction(async (tx) => {
    const purged: PurgedRow[] = [
      ...(await tx
        .delete(transactions)
        .where(and(isNotNull(transactions.deletedAt), lt(transactions.deletedAt, cutoff)))
        .returning({ householdId: transactions.householdId, serverSeq: transactions.serverSeq })),
      ...(await tx
        .delete(budgets)
        .where(and(isNotNull(budgets.deletedAt), lt(budgets.deletedAt, cutoff)))
        .returning({ householdId: budgets.householdId, serverSeq: budgets.serverSeq })),
      ...(await tx
        .delete(exchangeRates)
        .where(and(isNotNull(exchangeRates.deletedAt), lt(exchangeRates.deletedAt, cutoff)))
        .returning({ householdId: exchangeRates.householdId, serverSeq: exchangeRates.serverSeq })),
    ]
    await raiseFloors(purged, tx)
    return purged.length
  })
}

async function raiseFloors(purged: PurgedRow[], tx: DbTransaction): Promise<void> {
  const highest = new Map<string, number>()
  for (const row of purged) highest.set(row.householdId, Math.max(highest.get(row.householdId) ?? 0, row.serverSeq))
  for (const [householdId, seq] of highest) {
    await tx
      .update(households)
      .set({ purgedThroughSeq: sql`greatest(${households.purgedThroughSeq}, ${seq})` })
      .where(sql`${households.id} = ${householdId}`)
  }
}
