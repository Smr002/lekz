import type { Locale } from '#shared/constants/locales'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'
import { createHouseholdSchema } from '#shared/schemas/member'
import { can } from '#shared/authorization/can'
import type { Currency } from '#shared/constants/currencies'
import type { HouseholdSummary } from '#shared/types/household'

export function useHouseholdSettings() {
  const { t, locale, setLocale } = useI18n()
  const store = useHouseholdStore()
  const { households, currentId } = storeToRefs(store)
  const { load } = useHouseholds()
  const { pending, errorMessage, run } = useApiAction()
  const nameError = ref<string | null>(null)

  const { current } = storeToRefs(store)
  const canManageHousehold = computed(() => current.value !== null && can(current.value.role, 'household:manage-members'))

  async function chooseBaseCurrency(baseCurrency: Currency): Promise<void> {
    const result = await run(() => $fetch(`/api/households/${currentId.value}`, { method: 'PATCH', body: { baseCurrency } }))
    if (result.ok) await load()
  }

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

  return { locale, current, canManageHousehold, chooseBaseCurrency, households, currentId, pending, errorMessage, nameError, select: store.select, chooseLocale, createHousehold }
}
