import type { Currency } from '../constants/currencies'
import { convertMinor, type RateEntry } from '../money/convert'
import type { ReportTransaction } from './summary'

export interface ConvertedTotals {
  currency: Currency
  incomeMinor: number
  expenseMinor: number
  /** Rows left out because no exchange rate was known for their date. */
  unconverted: number
}

/** Household total in one currency: each row converted at the rate of its own date. */
export function convertedTotals(
  transactions: ReportTransaction[],
  currencyOfWallet: (walletId: string) => Currency | undefined,
  target: Currency,
  rates: RateEntry[],
): ConvertedTotals {
  const totals: ConvertedTotals = { currency: target, incomeMinor: 0, expenseMinor: 0, unconverted: 0 }
  for (const transaction of transactions) {
    const from = currencyOfWallet(transaction.walletId)
    if (!from) continue
    const converted = convertMinor(transaction.amountMinor, from, target, transaction.occurredOn, rates)
    if (converted === null) totals.unconverted++
    else if (transaction.type === 'income') totals.incomeMinor += converted
    else totals.expenseMinor += converted
  }
  return totals
}
