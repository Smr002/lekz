import { describe, expect, it } from 'vitest'
import { convertMinor, rateOn, RATE_SCALE, type RateEntry } from '#shared/money/convert'
import { parseRateToMicro, microToInputText } from '#shared/money/parse-rate'
import { convertedTotals } from '#shared/reports/converted'

const rates: RateEntry[] = [
  { currency: 'EUR', rateDate: '2026-01-01', rateMicro: 100_000_000 },
  { currency: 'EUR', rateDate: '2026-06-01', rateMicro: 98_500_000 },
  { currency: 'USD', rateDate: '2026-01-01', rateMicro: 90_000_000 },
]

describe('rateOn', () => {
  it('uses the newest rate on or before the date', () => {
    expect(rateOn(rates, 'EUR', '2026-05-31')).toBe(100_000_000)
    expect(rateOn(rates, 'EUR', '2026-06-01')).toBe(98_500_000)
    expect(rateOn(rates, 'EUR', '2025-12-31')).toBeNull()
  })

  it('treats the pivot currency as 1 and unknown currencies as missing', () => {
    expect(rateOn(rates, 'ALL', '2020-01-01')).toBe(RATE_SCALE)
    expect(rateOn([], 'USD', '2026-01-01')).toBeNull()
  })
})

describe('convertMinor', () => {
  it('converts EUR to ALL and back with one rounding step', () => {
    expect(convertMinor(1000, 'EUR', 'ALL', '2026-02-01', rates)).toBe(100_000)
    expect(convertMinor(100_000, 'ALL', 'EUR', '2026-02-01', rates)).toBe(1000)
    expect(convertMinor(1000, 'EUR', 'ALL', '2026-07-01', rates)).toBe(98_500)
  })

  it('converts between two non-pivot currencies through ALL', () => {
    // 10.00 USD = 900.00 ALL = 9.00 EUR at 100 ALL per EUR
    expect(convertMinor(1000, 'USD', 'EUR', '2026-02-01', rates)).toBe(900)
  })

  it('rounds half away from zero', () => {
    expect(convertMinor(1, 'ALL', 'EUR', '2026-02-01', [{ currency: 'EUR', rateDate: '2026-01-01', rateMicro: 2_000_000 }])).toBe(1)
    expect(convertMinor(-1, 'ALL', 'EUR', '2026-02-01', [{ currency: 'EUR', rateDate: '2026-01-01', rateMicro: 2_000_000 }])).toBe(-1)
    expect(convertMinor(1, 'ALL', 'EUR', '2026-02-01', [{ currency: 'EUR', rateDate: '2026-01-01', rateMicro: 3_000_000 }])).toBe(0)
  })

  it('returns the amount unchanged for the same currency and null without a rate', () => {
    expect(convertMinor(123, 'EUR', 'EUR', '2026-02-01', [])).toBe(123)
    expect(convertMinor(100, 'EUR', 'ALL', '2025-01-01', rates)).toBeNull()
  })

  it('stays exact for very large amounts', () => {
    expect(convertMinor(9_000_000_000_000, 'EUR', 'ALL', '2026-02-01', rates)).toBe(900_000_000_000_000)
  })
})

describe('convertedTotals', () => {
  const currencyOf = (id: string) => (id === 'e' ? ('EUR' as const) : id === 'a' ? ('ALL' as const) : undefined)
  const tx = (walletId: string, type: 'expense' | 'income', amountMinor: number, occurredOn = '2026-02-01') => ({
    walletId, type, amountMinor, occurredOn, categoryId: null,
  })

  it('adds every currency into the target at each row\'s own date', () => {
    const totals = convertedTotals([tx('a', 'income', 50_000), tx('e', 'expense', 1000), tx('e', 'expense', 1000, '2026-07-01')], currencyOf, 'ALL', rates)
    expect(totals).toEqual({ currency: 'ALL', incomeMinor: 50_000, expenseMinor: 100_000 + 98_500, unconverted: 0 })
  })

  it('counts rows without a usable rate instead of guessing', () => {
    const totals = convertedTotals([tx('e', 'expense', 1000, '2025-01-01'), tx('a', 'expense', 10)], currencyOf, 'ALL', rates)
    expect(totals).toMatchObject({ expenseMinor: 10, unconverted: 1 })
  })
})

describe('parseRateToMicro', () => {
  it.each([['98.5', 98_500_000], ['98,5', 98_500_000], ['100', 100_000_000], ['0.000001', 1], ['91.123456', 91_123_456]])(
    'parses %s',
    (input, expected) => {
      expect(parseRateToMicro(input)).toBe(expected)
    },
  )

  it.each(['', '0', '0.0', 'abc', '1.2345678', '-5', '1.000,5'])('rejects %j', (input) => {
    expect(parseRateToMicro(input)).toBeNull()
  })

  it('round-trips through the editable text', () => {
    expect(microToInputText(98_500_000)).toBe('98.5')
    expect(microToInputText(100_000_000)).toBe('100')
    expect(parseRateToMicro(microToInputText(91_123_456))).toBe(91_123_456)
  })
})
