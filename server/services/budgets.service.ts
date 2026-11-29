import { can } from '#shared/authorization/can'
import type { SetBudgetInput } from '#shared/schemas/budget'
import type { BudgetDto } from '#shared/types/budget'
import { newId } from '#shared/utils/id'
import { useDb } from '../db/client'
import { findBudgetForMonth, insertBudget, updateBudgetAmount, type BudgetRow } from '../repositories/budgets.repository'
import { findCategory } from '../repositories/categories.repository'
import { reserveSeq } from '../repositories/households.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

export function toBudgetDto(row: BudgetRow): BudgetDto {
  return { id: row.id, categoryId: row.categoryId, currency: row.currency, amountMinor: row.amountMinor, validFrom: row.validFrom }
}

/** Creates or updates the budget that starts in `validFrom`; later months keep their own rows. */
export async function setBudget(userId: string, householdId: string, input: SetBudgetInput): Promise<BudgetDto> {
  const role = await requireMembership(userId, householdId)
  if (!can(role, 'budget:manage')) throw appError('FORBIDDEN')
  const category = await findCategory(householdId, input.categoryId)
  if (!category || category.kind !== 'expense') throw appError('VALIDATION_FAILED', 'Budgets apply to expense categories')

  return useDb().transaction(async (tx) => {
    const serverSeq = await reserveSeq(householdId, 1, tx)
    const existing = await findBudgetForMonth(householdId, input.categoryId, input.currency, input.validFrom, tx)
    const row = existing
      ? await updateBudgetAmount(existing.id, input.amountMinor, serverSeq, tx)
      : await insertBudget({ id: newId(), householdId, ...input, serverSeq }, tx)
    return toBudgetDto(row)
  })
}
