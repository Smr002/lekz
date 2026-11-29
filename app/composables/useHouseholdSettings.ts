import type { Locale } from '#shared/constants/locales'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'
import { createHouseholdSchema } from '#shared/schemas/member'
import type { HouseholdSummary } from '#shared/types/household'

export function useHouseholdSettings() {
  const { t, locale, setLocale } = useI18n()
  const store = useHouseholdStore()
  const { households, currentId } = storeToRefs(store)
  const { load } = useHouseholds()
  const { pending, errorMessage, run } = useApiAction()
  const nameError = ref<string | null>(null)

  async function chooseLocale(code: Locale): Promise<void> {
    await setLocale(code)
    localStorage.setItem(STORAGE_KEYS.locale, code)
  }

  async function createHousehold(name: string): Promise<boolean> {
    nameError.value = null
    const parsed = createHouseholdSchema.safeParse({ name })
    if (!parsed.success) {
      nameError.value = t('validation.householdName')
      return false
    }
    const result = await run(() => $fetch<HouseholdSummary>('/api/households', { method: 'POST', body: parsed.data }))
    if (!result.ok) return false
    await load()
    store.select(result.value.id)
    return true
  }

  return { locale, households, currentId, pending, errorMessage, nameError, select: store.select, chooseLocale, createHousehold }
}
