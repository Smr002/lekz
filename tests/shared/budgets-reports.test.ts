import { describe, expect, it } from 'vitest'
import { budgetProgress, effectiveBudgets } from '#shared/reports/budgets'
import { categoryBreakdown } from '#shared/reports/breakdown'
import { monthlyTrend } from '#shared/reports/trend'
import type { BudgetDto } from '#shared/types/budget'

const budget = (validFrom: string, amountMinor: number, categoryId = 'food', currency: 'ALL' | 'EUR' = 'ALL'): BudgetDto => ({
  id: `${categoryId}-${validFrom}`, categoryId, currency, amountMinor, validFrom,
})

describe('effectiveBudgets', () => {
  it('uses the latest row that started on or before the month', () => {
    const budgets = [budget('2026-01-01', 1000), budget('2026-06-01', 2000), budget('2026-09-01', 3000)]
    expect(effectiveBudgets(budgets, '2026-07')[0]?.amountMinor).toBe(2000)
    expect(effectiveBudgets(budgets, '2026-09')[0]?.amountMinor).toBe(3000)
    expect(effectiveBudgets(budgets, '2025-12')).toEqual([])
  })

  it('treats a zero amount as "no budget from here on" without touching earlier months', () => {
    const budgets = [budget('2026-01-01', 1000), budget('2026-05-01', 0)]
    expect(effectiveBudgets(budgets, '2026-04')).toHaveLength(1)
    expect(effectiveBudgets(budgets, '2026-05')).toEqual([])
  })

  it('keeps categories and currencies apart', () => {
    const budgets = [budget('2026-01-01', 100, 'food'), budget('2026-01-01', 200, 'food', 'EUR'), budget('2026-01-01', 300, 'fun')]
    expect(effectiveBudgets(budgets, '2026-02')).toHaveLength(3)
  })
})

describe('budgetProgress', () => {
  const budgets = [budget('2026-01-01', 10000)]
  const spend = (amountMinor: number, categoryId: string | null = 'food', currency: 'ALL' | 'EUR' = 'ALL') => ({ categoryId, currency, amountMinor })

  it('reports ok, warning and over', () => {
    expect(budgetProgress(budgets, [spend(5000)], '2026-02')[0]).toMatchObject({ status: 'ok', ratio: 0.5, remainingMinor: 5000 })
    expect(budgetProgress(budgets, [spend(8000)], '2026-02')[0]?.status).toBe('warning')
    expect(budgetProgress(budgets, [spend(10000)], '2026-02')[0]?.status).toBe('warning')
    expect(budgetProgress(budgets, [spend(12000)], '2026-02')[0]).toMatchObject({ status: 'over', ratio: 1, remainingMinor: -2000 })
  })

  it('ignores other categories and currencies, and sums several spends', () => {
    const result = budgetProgress(budgets, [spend(1000), spend(2000), spend(9999, 'fun'), spend(9999, 'food', 'EUR')], '2026-02')
    expect(result[0]?.spentMinor).toBe(3000)
  })
})

describe('categoryBreakdown', () => {
  const tx = (walletId: string, categoryId: string | null, amountMinor: number, type: 'expense' | 'income' = 'expense') => ({
    walletId, categoryId, amountMinor, type, occurredOn: '2026-11-01',
  })
  const currencyOf = (id: string) => (id === 'a' ? ('ALL' as const) : id === 'e' ? ('EUR' as const) : undefined)

  it('sorts categories by total and computes shares per currency', () => {
    const [all] = categoryBreakdown([tx('a', 'x', 100), tx('a', 'y', 300), tx('a', 'x', 100), tx('a', null, 100), tx('a', 'z', 50, 'income')], 'expense', currencyOf)
    expect(all?.totalMinor).toBe(600)
    expect(all?.entries.map((entry) => [entry.categoryId, entry.totalMinor])).toEqual([['y', 300], ['x', 200], [null, 100]])
    expect(all?.entries[0]?.share).toBe(0.5)
  })

  it('separates currencies and skips unknown wallets', () => {
    const result = categoryBreakdown([tx('a', 'x', 100), tx('e', 'x', 5), tx('gone', 'x', 9)], 'expense', currencyOf)
    expect(result.map((entry) => [entry.currency, entry.totalMinor])).toEqual([['ALL', 100], ['EUR', 5]])
  })
})

describe('monthlyTrend', () => {
  it('returns every month in range, oldest first, including empty ones', () => {
    const currencyOf = () => 'ALL' as const
    const trend = monthlyTrend(
      [
        { walletId: 'a', categoryId: null, amountMinor: 100, type: 'expense', occurredOn: '2026-11-03' },
        { walletId: 'a', categoryId: null, amountMinor: 500, type: 'income', occurredOn: '2026-09-30' },
        { walletId: 'a', categoryId: null, amountMinor: 7, type: 'expense', occurredOn: '2026-01-01' },
      ],
      'ALL', currencyOf, '2026-11', 3,
    )
    expect(trend).toEqual([
      { month: '2026-09', incomeMinor: 500, expenseMinor: 0 },
      { month: '2026-10', incomeMinor: 0, expenseMinor: 0 },
      { month: '2026-11', incomeMinor: 0, expenseMinor: 100 },
    ])
  })
})
