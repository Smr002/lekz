import type { Currency } from '../constants/currencies'

export interface BudgetDto {
  id: string
  categoryId: string
  currency: Currency
  amountMinor: number
  /** First day of the month the amount starts to apply; it stays in force until a later row. */
  validFrom: string
}
