import { formatMinor } from '#shared/money/format-amount'
import type { Currency } from '#shared/constants/currencies'

/** Locale-aware display helpers; stored values are never changed. */
export function useFormat() {
  const { locale } = useI18n()

  const money = (amountMinor: number, currency: Currency): string => formatMinor(amountMinor, currency, locale.value)

  const dayLabel = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale.value, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
      new Date(`${isoDate}T00:00:00Z`),
    )

  const shortDate = (isoDate: string): string =>
    new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
      new Date(`${isoDate}T00:00:00Z`),
    )

  const monthLabel = (month: string): string =>
    new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${month}-01T00:00:00Z`),
    )

  return { money, dayLabel, shortDate, monthLabel }
}
