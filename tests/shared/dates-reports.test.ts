import { describe, expect, it } from 'vitest'
import { APP_TIME_ZONE } from '#shared/constants/recurring'
import { isoDateInZone, localIsoDate, monthRange, shiftMonth } from '#shared/dates/month'
import { resolveWallet } from '#shared/parser/resolve-wallet'
import { groupByDate, netMinor, summarizeByCurrency } from '#shared/reports/summary'

describe('month helpers', () => {
  it('computes the first and last day, including leap years', () => {
    expect(monthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    expect(monthRange('2028-02').to).toBe('2028-02-29')
    expect(monthRange('2026-12').to).toBe('2026-12-31')
  })

  it('shifts across year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-06', 0)).toBe('2026-06')
  })

  it('formats a local date without timezone drift', () => {
    expect(localIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('knows the date in another time zone', () => {
    const lateEveningUtc = new Date('2026-06-30T23:30:00Z')
    expect(isoDateInZone(lateEveningUtc, 'UTC')).toBe('2026-06-30')
    expect(isoDateInZone(lateEveningUtc, APP_TIME_ZONE)).toBe('2026-07-01')
  })

  it('rejects malformed months', () => {
    expect(() => monthRange('2026-1')).toThrow()
  })
})

describe('summarizeByCurrency', () => {
  const currencies: Record<string, 'ALL' | 'EUR'> = { w1: 'ALL', w2: 'EUR' }
  const tx = (walletId: string, type: 'expense' | 'income', amountMinor: number) => ({
    walletId, type, amountMinor, categoryId: null, occurredOn: '2026-11-01',
  })

  it('totals each currency separately', () => {
    const totals = summarizeByCurrency(
      [tx('w1', 'expense', 300), tx('w1', 'income', 1000), tx('w2', 'expense', 50), tx('w1', 'expense', 200)],
      (id) => currencies[id],
    )
    expect(totals).toEqual([
      { currency: 'ALL', incomeMinor: 1000, expenseMinor: 500 },
      { currency: 'EUR', incomeMinor: 0, expenseMinor: 50 },
    ])
    expect(netMinor(totals[0]!)).toBe(500)
  })

  it('skips rows with an unknown wallet', () => {
    expect(summarizeByCurrency([tx('gone', 'expense', 10)], () => undefined)).toEqual([])
  })
})

describe('groupByDate', () => {
  it('keeps the incoming order of dates and rows', () => {
    const groups = groupByDate([
      { occurredOn: '2026-11-02', id: 'a' },
      { occurredOn: '2026-11-02', id: 'b' },
      { occurredOn: '2026-11-01', id: 'c' },
    ])
    expect(groups.map((group) => [group.date, group.rows.map((row) => row.id)])).toEqual([
      ['2026-11-02', ['a', 'b']],
      ['2026-11-01', ['c']],
    ])
  })
})

describe('resolveWallet', () => {
  const wallets = [
    { id: 'a', currency: 'ALL' as const },
    { id: 'b', currency: 'EUR' as const },
    { id: 'c', currency: 'EUR' as const },
  ]

  it('prefers the last used wallet when it fits', () => {
    expect(resolveWallet(wallets, null, 'c')?.id).toBe('c')
    expect(resolveWallet(wallets, 'EUR', 'a')?.id).toBe('b')
  })

  it('returns null when no wallet has the currency', () => {
    expect(resolveWallet(wallets, 'USD', null)).toBeNull()
    expect(resolveWallet([], null, null)).toBeNull()
  })
})
