import type { Currency } from '../constants/currencies'

/** Both fields are null while the person has not entered an income. */
export interface IncomeDto {
  amountMinor: number | null
  currency: Currency | null
}
