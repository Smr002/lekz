import { and, asc, eq, isNotNull, isNull, lte, or } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { recurringRules, transactions, wallets } from '../db/schema'

export type RecurringRow = typeof recurringRules.$inferSelect
export type NewRecurring = typeof recurringRules.$inferInsert
export type GeneratedTransaction = typeof transactions.$inferInsert

export async function insertRule(values: NewRecurring, executor: DbExecutor = useDb()): Promise<RecurringRow> {
  const [row] = await executor.insert(recurringRules).values(values).returning()
  if (!row) throw new Error('Recurring rule insert returned no row')
  return row
}

export async function findRule(householdId: string, ruleId: string, executor: DbExecutor = useDb()) {
  const [row] = await executor
    .select()
    .from(recurringRules)
    .where(and(eq(recurringRules.householdId, householdId), eq(recurringRules.id, ruleId), isNull(recurringRules.deletedAt)))
  return row
}

/** Rules in shared wallets or the user's own private wallets, minus other people's private rules. */
export async function listVisibleRules(householdId: string, userId: string, executor: DbExecutor = useDb()) {
  const rows = await executor
    .select({ rule: recurringRules })
    .from(recurringRules)
    .innerJoin(wallets, and(eq(wallets.id, recurringRules.walletId), eq(wallets.householdId, recurringRules.householdId)))
    .where(
      and(
        eq(recurringRules.householdId, householdId),
        isNull(recurringRules.deletedAt),
        or(eq(wallets.isShared, true), eq(wallets.ownerId, userId)),
        or(eq(recurringRules.isPrivate, false), eq(recurringRules.createdBy, userId)),
      ),
    )
    .orderBy(asc(recurringRules.createdAt))
  return rows.map((row) => row.rule)
}

export async function softDeleteRule(ruleId: string, executor: DbExecutor = useDb()): Promise<void> {
  await executor.update(recurringRules).set({ deletedAt: new Date() }).where(eq(recurringRules.id, ruleId))
}

export async function setNextRun(ruleId: string, nextRunOn: string | null, executor: DbExecutor = useDb()): Promise<void> {
  await executor.update(recurringRules).set({ nextRunOn }).where(eq(recurringRules.id, ruleId))
}

export async function listDueRules(today: string, householdId: string | null, executor: DbExecutor = useDb()) {
  return executor
    .select({ id: recurringRules.id, householdId: recurringRules.householdId })
    .from(recurringRules)
    .where(
      and(
        isNull(recurringRules.deletedAt),
        isNotNull(recurringRules.nextRunOn),
        lte(recurringRules.nextRunOn, today),
        householdId ? eq(recurringRules.householdId, householdId) : undefined,
      ),
    )
}

/** Duplicates (same rule and date) are skipped, which is what makes repeated runs harmless. */
export async function insertGeneratedTransactions(rows: GeneratedTransaction[], executor: DbExecutor = useDb()): Promise<void> {
  if (rows.length === 0) return
  await executor.insert(transactions).values(rows).onConflictDoNothing()
}
