import { canCreateWallet, canManageWallet } from '#shared/authorization/wallet-access'
import type { CreateWalletInput, UpdateWalletInput } from '#shared/schemas/wallet'
import type { WalletDto } from '#shared/types/wallet'

export function useWallets() {
  const { user } = useAuth()
  const { current } = useHouseholds()
  const { wallets, activeWallets } = useReferenceData()
  const { syncNow } = useSync()
  const { pending, errorMessage, run } = useApiAction()

  const role = computed(() => current.value?.role ?? null)
  const canCreateShared = computed(() => role.value !== null && canCreateWallet(role.value, true))
  const canCreatePrivate = computed(() => role.value !== null && canCreateWallet(role.value, false))
  const archivedWallets = computed(() => wallets.value.filter((wallet) => wallet.archivedAt !== null))

  function canManage(wallet: WalletDto): boolean {
    return role.value !== null && user.value !== null && canManageWallet(role.value, user.value.id, wallet)
  }

  function endpoint(walletId?: string): string {
    const base = `/api/households/${current.value?.id}/wallets`
    return walletId ? `${base}/${walletId}` : base
  }

  /** The server answers; a sync then brings the change into the local database. */
  async function send(action: () => Promise<unknown>): Promise<boolean> {
    const result = await run(action)
    if (result.ok) await syncNow()
    return result.ok
  }

  const create = (input: CreateWalletInput) => send(() => $fetch(endpoint(), { method: 'POST', body: input }))
  const update = (walletId: string, patch: UpdateWalletInput) =>
    send(() => $fetch(endpoint(walletId), { method: 'PATCH', body: patch }))

  return { activeWallets, archivedWallets, pending, errorMessage, canCreateShared, canCreatePrivate, canManage, create, update }
}
