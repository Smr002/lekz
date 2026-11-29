import { defineStore } from 'pinia'
import type { HouseholdSummary } from '#shared/types/household'

export const useHouseholdStore = defineStore('household', () => {
  const households = ref<HouseholdSummary[]>([])
  const currentId = ref<string | null>(null)

  const current = computed(() => households.value.find((household) => household.id === currentId.value) ?? null)

  function setHouseholds(next: HouseholdSummary[]): void {
    households.value = next
    const stillExists = next.some((household) => household.id === currentId.value)
    if (!stillExists) currentId.value = next[0]?.id ?? null
  }

  function reset(): void {
    households.value = []
    currentId.value = null
  }

  return { households, currentId, current, setHouseholds, reset }
})
