import { describe, expect, it } from 'vitest'
import { incomeUsage } from '#shared/reports/income-usage'
import { setIncomeSchema } from '#shared/schemas/profile'

const currencyOf = (id: string) => (id === 'e' ? ('EUR' as const) : id === 'a' ? ('ALL' as const) : undefined)
const expense = (walletId: string, amountMinor: number, type: 'expense' | 'income' = 'expense', occurredOn = '2026-11-05') => ({
  walletId, amountMinor, type, occurredOn, categoryId: null,
})
const rates = [{ currency: 'EUR' as const, rateDate: '2026-01-01', rateMicro: 100_000_000 }]

describe('incomeUsage', () => {
  it('reports the share spent and what remains', () => {
    const usage = incomeUsage([expense('a', 30_000), expense('a', 10_000)], currencyOf, 100_000, 'ALL', rates)
    expect(usage).toMatchObject({ spentMinor: 40_000, remainingMinor: 60_000, ratio: 0.4, percentSpent: 40, status: 'ok' })
  })

  it('warns from 80% and flags overspending without letting the bar overflow', () => {
    expect(incomeUsage([expense('a', 80_000)], currencyOf, 100_000, 'ALL', rates)?.status).toBe('warning')
    const over = incomeUsage([expense('a', 120_000)], currencyOf, 100_000, 'ALL', rates)
    expect(over).toMatchObject({ status: 'over', ratio: 1, percentSpent: 120, remainingMinor: -20_000 })
  })

  it('converts other currencies into the income currency and ignores income rows', () => {
    const usage = incomeUsage([expense('e', 100), expense('a', 5_000), expense('a', 999_999, 'income')], currencyOf, 100_000, 'ALL', rates)
    expect(usage?.spentMinor).toBe(10_000 + 5_000)
  })

  it('counts expenses it cannot convert instead of guessing', () => {
    const usage = incomeUsage([expense('e', 100, 'expense', '2025-01-01')], currencyOf, 100_000, 'ALL', rates)
    expect(usage).toMatchObject({ spentMinor: 0, unconverted: 1 })
  })

  it('returns null for a zero income', () => {
    expect(incomeUsage([expense('a', 1)], currencyOf, 0, 'ALL', rates)).toBeNull()
  })
})

describe('setIncomeSchema', () => {
  it('accepts an amount with a currency, or both null to clear', () => {
    expect(setIncomeSchema.safeParse({ amountMinor: 8_000_000, currency: 'ALL' }).success).toBe(true)
    expect(setIncomeSchema.safeParse({ amountMinor: null, currency: null }).success).toBe(true)
  })

  it('rejects half-filled, negative and unknown-currency values', () => {
    expect(setIncomeSchema.safeParse({ amountMinor: 100, currency: null }).success).toBe(false)
    expect(setIncomeSchema.safeParse({ amountMinor: null, currency: 'EUR' }).success).toBe(false)
    expect(setIncomeSchema.safeParse({ amountMinor: -1, currency: 'EUR' }).success).toBe(false)
    expect(setIncomeSchema.safeParse({ amountMinor: 1, currency: 'GBP' }).success).toBe(false)
  })
})
