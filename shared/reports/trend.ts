import type { Currency } from '../constants/currencies'
import { monthOf, shiftMonth } from '../dates/month'
import type { ReportTransaction } from './summary'

export interface MonthTrendPoint {
  month: string
  incomeMinor: number
  expenseMinor: number
}

/** The last `months` months ending at `endMonth` for one currency, oldest first, empty months included. */
export function monthlyTrend(
  transactions: ReportTransaction[],
  currency: Currency,
  currencyOfWallet: (walletId: string) => Currency | undefined,
  endMonth: string,
  months: number,
): MonthTrendPoint[] {
  const points = Array.from({ length: months }, (_, index) => ({
    month: shiftMonth(endMonth, index - (months - 1)),
    incomeMinor: 0,
    expenseMinor: 0,
  }))
  const byMonth = new Map(points.map((point) => [point.month, point]))
  for (const transaction of transactions) {
    if (currencyOfWallet(transaction.walletId) !== currency) continue
    const point = byMonth.get(monthOf(transaction.occurredOn))
    if (!point) continue
    if (transaction.type === 'income') point.incomeMinor += transaction.amountMinor
    else point.expenseMinor += transaction.amountMinor
  }
  return points
}
