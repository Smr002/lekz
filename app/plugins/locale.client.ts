import { LOCALES } from '#shared/constants/locales'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'

export default defineNuxtPlugin(async (nuxtApp) => {
  const saved = localStorage.getItem(STORAGE_KEYS.locale)
  const locale = LOCALES.find((code) => code === saved)
  if (!locale) return

  if (nuxtApp.payload.serverRendered && nuxtApp.isHydrating) {
    nuxtApp.hooks.hookOnce('app:mounted', async () => {
      await nuxtApp.$i18n.setLocale(locale)
    })
    return
  }

  await nuxtApp.$i18n.setLocale(locale)
})
