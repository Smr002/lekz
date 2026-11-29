import type { HouseholdSummary } from '#shared/types/household'

export function useHouseholds() {
  const { t } = useI18n()
  const store = useHouseholdStore()
  const { current } = storeToRefs(store)
  const loading = ref(false)
  const errorMessage = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    errorMessage.value = null
    try {
      store.setHouseholds(await $fetch<HouseholdSummary[]>('/api/households'))
    } catch (error) {
      const code = apiErrorCode(error)
      errorMessage.value = t(code ? `errors.${code}` : 'errors.NETWORK')
    } finally {
      loading.value = false
    }
  }

  return { current, loading, errorMessage, load }
}
