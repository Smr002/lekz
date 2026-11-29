import type { HouseholdRole } from '../constants/roles'
import { can } from './can'

export interface WalletOwnership {
  isShared: boolean
  ownerId: string | null
}

/** Shared wallets are visible to every member; private wallets only to their owner. */
export function isWalletVisibleTo(userId: string, wallet: WalletOwnership): boolean {
  return wallet.isShared || wallet.ownerId === userId
}

export function canManageWallet(role: HouseholdRole, userId: string, wallet: WalletOwnership): boolean {
  if (wallet.isShared) return can(role, 'wallet:manage-shared')
  return wallet.ownerId === userId && can(role, 'wallet:create-private')
}

export function canCreateWallet(role: HouseholdRole, isShared: boolean): boolean {
  return can(role, isShared ? 'wallet:manage-shared' : 'wallet:create-private')
}
