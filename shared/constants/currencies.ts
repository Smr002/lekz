export const CURRENCIES = ['ALL', 'EUR', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

/** Exchange rates are stored against this currency; cross rates are derived. */
export const PIVOT_CURRENCY: Currency = 'ALL'
export const DEFAULT_BASE_CURRENCY: Currency = 'ALL'
