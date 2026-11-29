import { can } from '#shared/authorization/can'
import { isTransactionVisibleTo } from '#shared/authorization/transaction-access'
import type { CategoryKind } from '#shared/constants/categories'
import type { HouseholdRole } from '#shared/constants/roles'
import type { SyncRejectionReason } from '#shared/constants/sync'
import type { TransactionChange } from '#shared/schemas/transaction'
import { isWalletVisibleTo, type WalletOwnership } from '#shared/authorization/wallet-access'

export interface ExistingTransaction {
  householdId: string
  walletId: string
  createdBy: string
  isPrivate: boolean
  deleted: boolean
}

export interface ChangeWallet extends WalletOwnership {
  archived: boolean
}

export interface ChangeContext {
  role: HouseholdRole
  userId: string
  householdId: string
  change: TransactionChange
  existing: ExistingTransaction | null
  /** The wallet the row lives in: the existing row's wallet, or the one a new row asks for. */
  wallet: ChangeWallet | null
  /** Kind of the requested category, or null when it does not exist in this household. */
  categoryKind: CategoryKind | null
}

export type ChangeDecision =
  | { kind: 'insert' | 'update'; isPrivate: boolean }
  | { kind: 'delete' }
  | { kind: 'reject'; reason: SyncRejectionReason }

const reject = (reason: SyncRejectionReason): ChangeDecision => ({ kind: 'reject', reason })

function categoryIsValid({ change, categoryKind }: ChangeContext): boolean {
  return change.categoryId === null || categoryKind === change.type
}

function decideNew(context: ChangeContext): ChangeDecision {
  const { change, wallet, userId } = context
  if (change.deleted) return reject('NOT_FOUND')
  if (!wallet || wallet.archived || !isWalletVisibleTo(userId, wallet)) return reject('WALLET_UNAVAILABLE')
  if (!categoryIsValid(context)) return reject('CATEGORY_MISMATCH')
  // A private wallet already hides everything in it, so the per-row flag only applies to shared wallets.
  return { kind: 'insert', isPrivate: wallet.isShared && change.isPrivate }
}

function decideExisting(context: ChangeContext, existing: ExistingTransaction): ChangeDecision {
  const { change, wallet, userId, role } = context
  if (!wallet || !isTransactionVisibleTo(userId, existing, wallet)) return reject('NOT_FOUND')
  if (existing.deleted) return reject('DELETED')
  if (change.walletId !== existing.walletId) return reject('WALLET_IMMUTABLE')

  const action = change.deleted ? 'transaction:delete' : 'transaction:update'
  if (!can(role, action, { isCreator: existing.createdBy === userId, isPrivate: existing.isPrivate })) {
    return reject('FORBIDDEN')
  }
  if (change.deleted) return { kind: 'delete' }

  const isPrivate = wallet.isShared && change.isPrivate
  if (isPrivate && !existing.isPrivate) return reject('PRIVACY_LOCKED')
  if (!categoryIsValid(context)) return reject('CATEGORY_MISMATCH')
  return { kind: 'update', isPrivate }
}

export function decideChange(context: ChangeContext): ChangeDecision {
  if (context.existing && context.existing.householdId !== context.householdId) return reject('ID_CONFLICT')
  if (!can(context.role, 'transaction:create')) return reject('FORBIDDEN')
  return context.existing ? decideExisting(context, context.existing) : decideNew(context)
}
