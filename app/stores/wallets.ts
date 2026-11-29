import { defineStore } from 'pinia'
import type { WalletDto } from '#shared/types/wallet'

export const useWalletStore = defineStore('wallets', () => {
  const wallets = ref<WalletDto[]>([])

  function setWallets(next: WalletDto[]): void {
    wallets.value = next
  }

  function upsert(wallet: WalletDto): void {
    const index = wallets.value.findIndex((existing) => existing.id === wallet.id)
    if (index === -1) wallets.value.push(wallet)
    else wallets.value[index] = wallet
  }

  function reset(): void {
    wallets.value = []
  }

  return { wallets, setWallets, upsert, reset }
})
