import { eq } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { users } from '../db/schema'

export async function findIncome(userId: string, executor: DbExecutor = useDb()) {
  const [row] = await executor
    .select({ amountMinor: users.monthlyIncomeMinor, currency: users.monthlyIncomeCurrency })
    .from(users)
    .where(eq(users.id, userId))
  return row
}

export async function updateIncome(
  userId: string,
  income: { amountMinor: number | null; currency: 'ALL' | 'EUR' | 'USD' | null },
  executor: DbExecutor = useDb(),
): Promise<void> {
  await executor
    .update(users)
    .set({ monthlyIncomeMinor: income.amountMinor, monthlyIncomeCurrency: income.currency })
    .where(eq(users.id, userId))
}
