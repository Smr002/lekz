import type { HouseholdSummary } from '#shared/types/household'
import { householdRepository } from '~/db/repositories/reference.repository'

export function useHouseholds() {
  const store = useHouseholdStore()
  const { current } = storeToRefs(store)
  const { pending: loading, errorMessage, run } = useApiAction()

  /** Online: refresh the list and cache it. Offline: fall back to the cached list. */
  async function load(): Promise<void> {
    const result = await run(() => $fetch<HouseholdSummary[]>('/api/households'))
    if (result.ok) {
      await householdRepository.replaceAll(result.value)
      store.setHouseholds(result.value)
      return
    }
    const cached = await householdRepository.list()
    if (cached.length > 0) {
      errorMessage.value = null
      store.setHouseholds(cached)
    }
  }

  async function ensureLoaded(): Promise<void> {
    if (!current.value) await load()
  }

  return { current, loading, errorMessage, load, ensureLoaded }
}
