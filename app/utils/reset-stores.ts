/** Clears every per-user store, e.g. on sign out, so the next user never sees stale data. */
export function resetUserStores(): void {
  useHouseholdStore().reset()
  useWalletStore().reset()
  useCategoryStore().reset()
}
