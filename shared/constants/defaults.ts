import type { CategoryKind } from './categories'
import type { Currency } from './currencies'

/** Stored as plain text when a household is created. Albanian-first, editable afterwards. */
export const DEFAULT_CATEGORIES: readonly { name: string; kind: CategoryKind }[] = [
  { name: 'Ushqim', kind: 'expense' },
  { name: 'Kafe dhe restorante', kind: 'expense' },
  { name: 'Transport', kind: 'expense' },
  { name: 'Fatura', kind: 'expense' },
  { name: 'Qira', kind: 'expense' },
  { name: 'Shëndet', kind: 'expense' },
  { name: 'Arsim', kind: 'expense' },
  { name: 'Veshje', kind: 'expense' },
  { name: 'Argëtim', kind: 'expense' },
  { name: 'Shtëpi', kind: 'expense' },
  { name: 'Dhurata', kind: 'expense' },
  { name: 'Të tjera', kind: 'expense' },
  { name: 'Rroga', kind: 'income' },
  { name: 'Punë shtesë', kind: 'income' },
  { name: 'Dhurata', kind: 'income' },
  { name: 'Të tjera', kind: 'income' },
]

export const DEFAULT_WALLET: { name: string; currency: Currency } = {
  name: 'Para në dorë',
  currency: 'ALL',
}
