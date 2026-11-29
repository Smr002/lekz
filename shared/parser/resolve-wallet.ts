import type { Currency } from '../constants/currencies'

export interface SelectableWallet {
  id: string
  currency: Currency
}

/** Picks the wallet for a new entry: the one in the typed currency, preferring the last one used. */
export function resolveWallet<Wallet extends SelectableWallet>(
  wallets: Wallet[],
  currency: Currency | null,
  lastWalletId: string | null,
): Wallet | null {
  const candidates = currency ? wallets.filter((wallet) => wallet.currency === currency) : wallets
  return candidates.find((wallet) => wallet.id === lastWalletId) ?? candidates[0] ?? null
}
