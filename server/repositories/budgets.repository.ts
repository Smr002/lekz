import { and, asc, eq, gt, isNull, lte } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { budgets } from '../db/schema'

export type BudgetRow = typeof budgets.$inferSelect
export type NewBudget = typeof budgets.$inferInsert

export async function findBudgetForMonth(
  householdId: string,
  categoryId: string,
  currency: BudgetRow['currency'],
  validFrom: string,
  executor: DbExecutor = useDb(),
) {
  const [row] = await executor
    .select()
    .from(budgets)
    .where(
      and(
        eq(budgets.householdId, householdId),
        eq(budgets.categoryId, categoryId),
        eq(budgets.currency, currency),
        eq(budgets.validFrom, validFrom),
        isNull(budgets.deletedAt),
      ),
    )
  return row
}

export async function insertBudget(values: NewBudget, executor: DbExecutor = useDb()): Promise<BudgetRow> {
  const [row] = await executor.insert(budgets).values(values).returning()
  if (!row) throw new Error('Budget insert returned no row')
  return row
}

export async function updateBudgetAmount(budgetId: string, amountMinor: number, serverSeq: number, executor: DbExecutor = useDb()) {
  const [row] = await executor.update(budgets).set({ amountMinor, serverSeq }).where(eq(budgets.id, budgetId)).returning()
  if (!row) throw new Error('Budget update returned no row')
  return row
}

export async function listBudgetsForPull(
  householdId: string,
  cursor: number,
  maxSeq: number,
  limit: number,
  executor: DbExecutor = useDb(),
): Promise<BudgetRow[]> {
  return executor
    .select()
    .from(budgets)
    .where(and(eq(budgets.householdId, householdId), gt(budgets.serverSeq, cursor), lte(budgets.serverSeq, maxSeq)))
    .orderBy(asc(budgets.serverSeq))
    .limit(limit)
}
