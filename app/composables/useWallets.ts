import { canCreateWallet, canManageWallet } from '#shared/authorization/wallet-access'
import type { CreateWalletInput, UpdateWalletInput } from '#shared/schemas/wallet'
import type { WalletDto } from '#shared/types/wallet'

export function useWallets() {
  const { user } = useAuth()
  const { current, ensureLoaded } = useHouseholds()
  const store = useWalletStore()
  const { wallets } = storeToRefs(store)
  const { pending, errorMessage, run } = useApiAction()

  const role = computed(() => current.value?.role ?? null)
  const canCreateShared = computed(() => role.value !== null && canCreateWallet(role.value, true))
  const canCreatePrivate = computed(() => role.value !== null && canCreateWallet(role.value, false))
  const activeWallets = computed(() => wallets.value.filter((wallet) => wallet.archivedAt === null))
  const archivedWallets = computed(() => wallets.value.filter((wallet) => wallet.archivedAt !== null))

  function canManage(wallet: WalletDto): boolean {
    return role.value !== null && user.value !== null && canManageWallet(role.value, user.value.id, wallet)
  }

  function endpoint(walletId?: string): string {
    const base = `/api/households/${current.value?.id}/wallets`
    return walletId ? `${base}/${walletId}` : base
  }

  async function load(): Promise<void> {
    await ensureLoaded()
    if (!current.value) return
    const result = await run(() => $fetch<WalletDto[]>(endpoint()))
    if (result.ok) store.setWallets(result.value)
  }

  async function create(input: CreateWalletInput): Promise<boolean> {
    const result = await run(() => $fetch<WalletDto>(endpoint(), { method: 'POST', body: input }))
    if (result.ok) store.upsert(result.value)
    return result.ok
  }

  async function update(walletId: string, patch: UpdateWalletInput): Promise<boolean> {
    const result = await run(() => $fetch<WalletDto>(endpoint(walletId), { method: 'PATCH', body: patch }))
    if (result.ok) store.upsert(result.value)
    return result.ok
  }

  return {
    activeWallets,
    archivedWallets,
    pending,
    errorMessage,
    canCreateShared,
    canCreatePrivate,
    canManage,
    load,
    create,
    update,
  }
}
