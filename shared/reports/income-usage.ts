import type { Currency } from '../constants/currencies'
import type { RateEntry } from '../money/convert'
import { convertedTotals } from './converted'
import type { ReportTransaction } from './summary'

export type IncomeUsageStatus = 'ok' | 'warning' | 'over'

export interface IncomeUsage {
  currency: Currency
  incomeMinor: number
  spentMinor: number
  remainingMinor: number
  /** 0..1 for the bar; spending above the income is capped at 1. */
  ratio: number
  /** The real share spent, which may exceed 1. */
  percentSpent: number
  status: IncomeUsageStatus
  /** Expenses left out because no exchange rate was known for their date. */
  unconverted: number
}

const WARNING_RATIO = 0.8

/**
 * How much of a monthly income the given expenses use, in the income's currency.
 * Callers pass only the person's own expenses; a zero income yields null instead of dividing by zero.
 */
export function incomeUsage(
  expenses: ReportTransaction[],
  currencyOfWallet: (walletId: string) => Currency | undefined,
  incomeMinor: number,
  incomeCurrency: Currency,
  rates: RateEntry[],
): IncomeUsage | null {
  if (incomeMinor <= 0) return null
  const { expenseMinor, unconverted } = convertedTotals(
    expenses.filter((expense) => expense.type === 'expense'),
    currencyOfWallet,
    incomeCurrency,
    rates,
  )
  const share = expenseMinor / incomeMinor
  const status: IncomeUsageStatus = share > 1 ? 'over' : share >= WARNING_RATIO ? 'warning' : 'ok'
  return {
    currency: incomeCurrency,
    incomeMinor,
    spentMinor: expenseMinor,
    remainingMinor: incomeMinor - expenseMinor,
    ratio: Math.min(share, 1),
    percentSpent: Math.round(share * 100),
    status,
    unconverted,
  }
}
