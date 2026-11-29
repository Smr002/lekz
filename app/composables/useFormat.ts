import type { InjectionKey } from 'vue'
import { dayLabel, monthLabel, monthShortLabel, shortDateLabel } from '#shared/dates/labels'
import { formatMinor } from '#shared/money/format-amount'
import type { Currency } from '#shared/constants/currencies'

export const amountLocaleKey: InjectionKey<string> = Symbol('amount-locale')

/** Locale-aware display helpers; stored values are never changed. */
export function useFormat() {
  const { locale } = useI18n()
  const amountLocale = inject(amountLocaleKey, null)

  return {
    money: (amountMinor: number, currency: Currency): string => formatMinor(amountMinor, currency, amountLocale ?? locale.value),
    dayLabel: (isoDate: string): string => dayLabel(isoDate, locale.value),
    shortDate: (isoDate: string): string => shortDateLabel(isoDate, locale.value),
    monthLabel: (month: string): string => monthLabel(month, locale.value),
    monthShort: (month: string): string => monthShortLabel(month, locale.value),
  }
}
