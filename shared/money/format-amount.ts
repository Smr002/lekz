import type { Currency } from '../constants/currencies'
import { MINOR_UNITS_PER_MAJOR } from '../constants/money'

/** Display only: the stored value stays an integer number of minor units. */
export function formatMinor(amountMinor: number, currency: Currency, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amountMinor / MINOR_UNITS_PER_MAJOR)
}

/** The plain editable text for an amount, e.g. 150050 -> "1500.50". */
export function minorToInputText(amountMinor: number): string {
  return (amountMinor / MINOR_UNITS_PER_MAJOR).toFixed(2)
}
