import { categoryRepository, walletRepository } from '~/db/repositories/reference.repository'
import type { LocalCategory, LocalWallet } from '~/db/lekz-db'

/** Wallets and categories of the current household, read from the local database so they work offline. */
export function useReferenceData() {
  const { currentId } = storeToRefs(useHouseholdStore())
  const { data: storedWallets } = useLiveQuery(
    () => currentId.value,
    (id) => (id ? walletRepository.listByHousehold(id) : Promise.resolve([])),
    [] as LocalWallet[],
  )
  const { data: storedCategories } = useLiveQuery(
    () => currentId.value,
    (id) => (id ? categoryRepository.listByHousehold(id) : Promise.resolve([])),
    [] as LocalCategory[],
  )

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)
  const wallets = computed(() => storedWallets.value.filter((wallet) => !wallet.deleted).sort(byName))
  const activeWallets = computed(() => wallets.value.filter((wallet) => wallet.archivedAt === null))
  const categories = computed(() => storedCategories.value.filter((category) => !category.deleted).sort(byName))
  const walletById = computed(() => new Map(wallets.value.map((wallet) => [wallet.id, wallet])))
  const categoryById = computed(() => new Map(categories.value.map((category) => [category.id, category])))

  return { wallets, activeWallets, categories, walletById, categoryById }
}
