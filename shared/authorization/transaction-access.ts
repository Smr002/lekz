import type { WalletOwnership } from './wallet-access'
import { isWalletVisibleTo } from './wallet-access'

export interface TransactionOwnership {
  isPrivate: boolean
  createdBy: string
}

/** A private transaction is visible only to its creator; a private wallet hides all of its rows. */
export function isTransactionVisibleTo(userId: string, transaction: TransactionOwnership, wallet: WalletOwnership): boolean {
  if (!isWalletVisibleTo(userId, wallet)) return false
  return !transaction.isPrivate || transaction.createdBy === userId
}
