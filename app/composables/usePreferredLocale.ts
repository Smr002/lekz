import type { Locale } from '#shared/constants/locales'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'

export function usePreferredLocale() {
  const { locale, setLocale } = useI18n()

  async function chooseLocale(code: Locale): Promise<void> {
    await setLocale(code)
    localStorage.setItem(STORAGE_KEYS.locale, code)
  }

  return { locale, chooseLocale }
}
