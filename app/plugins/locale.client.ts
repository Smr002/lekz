import { LOCALES } from '#shared/constants/locales'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'

export default defineNuxtPlugin(async (nuxtApp) => {
  const saved = localStorage.getItem(STORAGE_KEYS.locale)
  const locale = LOCALES.find((code) => code === saved)
  if (locale) await nuxtApp.$i18n.setLocale(locale)
})
