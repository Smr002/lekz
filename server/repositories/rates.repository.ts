import { and, asc, eq, gt, isNull, lte } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { exchangeRates } from '../db/schema'

export type RateRow = typeof exchangeRates.$inferSelect
export type NewRate = typeof exchangeRates.$inferInsert

export async function findRate(householdId: string, currency: RateRow['currency'], rateDate: string, executor: DbExecutor = useDb()) {
  const [row] = await executor
    .select()
    .from(exchangeRates)
    .where(
      and(
        eq(exchangeRates.householdId, householdId),
        eq(exchangeRates.currency, currency),
        eq(exchangeRates.rateDate, rateDate),
        isNull(exchangeRates.deletedAt),
      ),
    )
  return row
}

export async function insertRate(values: NewRate, executor: DbExecutor = useDb()): Promise<RateRow> {
  const [row] = await executor.insert(exchangeRates).values(values).returning()
  if (!row) throw new Error('Rate insert returned no row')
  return row
}

export async function updateRateValue(rateId: string, rateMicro: number, serverSeq: number, executor: DbExecutor = useDb()) {
  const [row] = await executor.update(exchangeRates).set({ rateMicro, serverSeq }).where(eq(exchangeRates.id, rateId)).returning()
  if (!row) throw new Error('Rate update returned no row')
  return row
}

export async function listRatesForPull(householdId: string, cursor: number, maxSeq: number, limit: number, executor: DbExecutor = useDb()) {
  return executor
    .select()
    .from(exchangeRates)
    .where(and(eq(exchangeRates.householdId, householdId), gt(exchangeRates.serverSeq, cursor), lte(exchangeRates.serverSeq, maxSeq)))
    .orderBy(asc(exchangeRates.serverSeq))
    .limit(limit)
}
