import { eq, sql } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { appError } from '../utils/errors'
import { households } from '../db/schema'

export interface NewHousehold {
  id: string
  name: string
  createdBy: string
}

export async function insertHousehold(values: NewHousehold, executor: DbExecutor = useDb()): Promise<void> {
  await executor.insert(households).values(values)
}

export async function findHouseholdById(householdId: string, executor: DbExecutor = useDb()) {
  const [household] = await executor.select().from(households).where(eq(households.id, householdId))
  return household
}

/**
 * Reserves `count` consecutive sync sequence numbers and returns the first one.
 * The row lock is held until the surrounding transaction ends, so sequence order equals
 * commit order. Always call it inside a transaction, before writing the synced rows.
 */
export async function reserveSeq(householdId: string, count: number, executor: DbExecutor): Promise<number> {
  const [row] = await executor
    .update(households)
    .set({ changeSeq: sql`${households.changeSeq} + ${count}` })
    .where(eq(households.id, householdId))
    .returning({ changeSeq: households.changeSeq })
  if (!row) throw appError('NOT_FOUND')
  return row.changeSeq - count + 1
}

/** Serializes membership changes in one household until the surrounding transaction ends. */
export async function lockHousehold(householdId: string, executor: DbExecutor): Promise<void> {
  await executor.select({ id: households.id }).from(households).where(eq(households.id, householdId)).for('update')
}

export async function updateHouseholdRow(
  householdId: string,
  patch: Partial<Pick<typeof households.$inferSelect, 'name' | 'baseCurrency'>>,
  executor: DbExecutor = useDb(),
) {
  const [row] = await executor.update(households).set(patch).where(eq(households.id, householdId)).returning()
  return row
}
