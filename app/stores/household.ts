import { defineStore } from 'pinia'
import { STORAGE_KEYS } from '#shared/constants/storage-keys'
import type { HouseholdSummary } from '#shared/types/household'

export const useHouseholdStore = defineStore('household', () => {
  const households = ref<HouseholdSummary[]>([])
  const currentId = ref<string | null>(localStorage.getItem(STORAGE_KEYS.currentHousehold))

  const current = computed(() => households.value.find((household) => household.id === currentId.value) ?? null)

  function select(householdId: string | null): void {
    currentId.value = householdId
    if (householdId) localStorage.setItem(STORAGE_KEYS.currentHousehold, householdId)
    else localStorage.removeItem(STORAGE_KEYS.currentHousehold)
  }

  /** Keeps the remembered household while it still exists, otherwise falls back to the first one. */
  function setHouseholds(next: HouseholdSummary[]): void {
    households.value = next
    const stillExists = next.some((household) => household.id === currentId.value)
    if (!stillExists) select(next[0]?.id ?? null)
  }

  function reset(): void {
    households.value = []
    select(null)
  }

  return { households, currentId, current, select, setHouseholds, reset }
})
