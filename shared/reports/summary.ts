import type { Currency } from '../constants/currencies'
import type { TransactionType } from '../constants/transactions'

export interface ReportTransaction {
  type: TransactionType
  amountMinor: number
  walletId: string
  categoryId: string | null
  occurredOn: string
}

export interface CurrencyTotals {
  currency: Currency
  incomeMinor: number
  expenseMinor: number
}

export function netMinor(totals: CurrencyTotals): number {
  return totals.incomeMinor - totals.expenseMinor
}

/** Totals per currency; rows whose wallet is unknown are skipped rather than guessed. */
export function summarizeByCurrency(
  transactions: ReportTransaction[],
  currencyOfWallet: (walletId: string) => Currency | undefined,
): CurrencyTotals[] {
  const totals = new Map<Currency, CurrencyTotals>()
  for (const transaction of transactions) {
    const currency = currencyOfWallet(transaction.walletId)
    if (!currency) continue
    const entry = totals.get(currency) ?? { currency, incomeMinor: 0, expenseMinor: 0 }
    if (transaction.type === 'income') entry.incomeMinor += transaction.amountMinor
    else entry.expenseMinor += transaction.amountMinor
    totals.set(currency, entry)
  }
  return [...totals.values()].sort((a, b) => a.currency.localeCompare(b.currency))
}

export function groupByDate<Row extends { occurredOn: string }>(rows: Row[]): { date: string; rows: Row[] }[] {
  const groups = new Map<string, Row[]>()
  for (const row of rows) groups.set(row.occurredOn, [...(groups.get(row.occurredOn) ?? []), row])
  return [...groups.entries()].map(([date, groupRows]) => ({ date, rows: groupRows }))
}
