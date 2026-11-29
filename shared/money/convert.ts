import { PIVOT_CURRENCY, type Currency } from '../constants/currencies'

/** Rates are stored as integers: 1 unit of the currency = rateMicro / 1_000_000 ALL. */
export const RATE_SCALE = 1_000_000

export interface RateEntry {
  currency: Currency
  rateDate: string
  rateMicro: number
}

/** The newest rate on or before `date`; the pivot currency is always 1. Null when none is known. */
export function rateOn(rates: RateEntry[], currency: Currency, date: string): number | null {
  if (currency === PIVOT_CURRENCY) return RATE_SCALE
  let best: RateEntry | null = null
  for (const rate of rates) {
    if (rate.currency !== currency || rate.rateDate > date) continue
    if (!best || rate.rateDate > best.rateDate) best = rate
  }
  return best?.rateMicro ?? null
}

/**
 * Converts once, through the pivot, with a single rounding step (half away from zero),
 * so USD to EUR is not rounded twice. BigInt keeps large amounts exact.
 */
export function convertMinor(amountMinor: number, from: Currency, to: Currency, date: string, rates: RateEntry[]): number | null {
  if (from === to) return amountMinor
  const rateFrom = rateOn(rates, from, date)
  const rateTo = rateOn(rates, to, date)
  if (rateFrom === null || rateTo === null) return null
  const magnitude = BigInt(Math.abs(amountMinor)) * BigInt(rateFrom)
  const divisor = BigInt(rateTo)
  const rounded = Number((magnitude * 2n + divisor) / (divisor * 2n))
  return amountMinor < 0 ? -rounded : rounded
}
