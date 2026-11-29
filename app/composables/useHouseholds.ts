import type { HouseholdSummary } from '#shared/types/household'

export function useHouseholds() {
  const store = useHouseholdStore()
  const { current } = storeToRefs(store)
  const { pending: loading, errorMessage, run } = useApiAction()

  async function load(): Promise<void> {
    const result = await run(() => $fetch<HouseholdSummary[]>('/api/households'))
    if (result.ok) store.setHouseholds(result.value)
  }

  async function ensureLoaded(): Promise<void> {
    if (!current.value) await load()
  }

  return { current, loading, errorMessage, load, ensureLoaded }
}
