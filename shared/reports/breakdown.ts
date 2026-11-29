import type { Currency } from '../constants/currencies'
import type { ReportTransaction } from './summary'

export interface BreakdownEntry {
  categoryId: string | null
  totalMinor: number
  /** Share of the currency's total, 0..1. */
  share: number
}

export interface CurrencyBreakdown {
  currency: Currency
  totalMinor: number
  entries: BreakdownEntry[]
}

/** Expense (or income) per category for each currency, biggest first. */
export function categoryBreakdown(
  transactions: ReportTransaction[],
  type: 'expense' | 'income',
  currencyOfWallet: (walletId: string) => Currency | undefined,
): CurrencyBreakdown[] {
  const byCurrency = new Map<Currency, Map<string | null, number>>()
  for (const transaction of transactions) {
    const currency = currencyOfWallet(transaction.walletId)
    if (!currency || transaction.type !== type) continue
    const categories = byCurrency.get(currency) ?? new Map<string | null, number>()
    categories.set(transaction.categoryId, (categories.get(transaction.categoryId) ?? 0) + transaction.amountMinor)
    byCurrency.set(currency, categories)
  }
  return [...byCurrency.entries()]
    .map(([currency, categories]) => {
      const totalMinor = [...categories.values()].reduce((sum, value) => sum + value, 0)
      const entries = [...categories.entries()]
        .map(([categoryId, amount]) => ({ categoryId, totalMinor: amount, share: amount / totalMinor }))
        .sort((a, b) => b.totalMinor - a.totalMinor)
      return { currency, totalMinor, entries }
    })
    .sort((a, b) => a.currency.localeCompare(b.currency))
}

