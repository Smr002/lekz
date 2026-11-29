import type { Currency } from '../constants/currencies'
import type { BudgetDto } from '../types/budget'
import { monthRange } from '../dates/month'

export type BudgetStatus = 'ok' | 'warning' | 'over'

export interface BudgetProgress {
  categoryId: string
  currency: Currency
  budgetMinor: number
  spentMinor: number
  remainingMinor: number
  /** 0..1 for the bar; spending above the budget is capped at 1. */
  ratio: number
  status: BudgetStatus
}

export interface BudgetSpend {
  categoryId: string | null
  currency: Currency
  amountMinor: number
}

const WARNING_RATIO = 0.8

/** The budget in force for a month per category and currency; amount 0 means none. */
export function effectiveBudgets(budgets: BudgetDto[], month: string): BudgetDto[] {
  const { from } = monthRange(month)
  const latest = new Map<string, BudgetDto>()
  for (const budget of budgets) {
    if (budget.validFrom > from) continue
    const key = `${budget.categoryId}|${budget.currency}`
    const current = latest.get(key)
    if (!current || budget.validFrom > current.validFrom) latest.set(key, budget)
  }
  return [...latest.values()].filter((budget) => budget.amountMinor > 0)
}

function statusFor(spentMinor: number, budgetMinor: number): BudgetStatus {
  if (spentMinor > budgetMinor) return 'over'
  return spentMinor >= budgetMinor * WARNING_RATIO ? 'warning' : 'ok'
}

export function budgetProgress(budgets: BudgetDto[], spends: BudgetSpend[], month: string): BudgetProgress[] {
  return effectiveBudgets(budgets, month)
    .map((budget) => {
      const spentMinor = spends
        .filter((spend) => spend.categoryId === budget.categoryId && spend.currency === budget.currency)
        .reduce((sum, spend) => sum + spend.amountMinor, 0)
      return {
        categoryId: budget.categoryId,
        currency: budget.currency,
        budgetMinor: budget.amountMinor,
        spentMinor,
        remainingMinor: budget.amountMinor - spentMinor,
        ratio: Math.min(spentMinor / budget.amountMinor, 1),
        status: statusFor(spentMinor, budget.amountMinor),
      }
    })
    .sort((a, b) => b.ratio - a.ratio)
}
