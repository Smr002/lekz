import type { HouseholdRole } from '../constants/roles'

export const ACTIONS = [
  'household:read',
  'household:manage-members',
  'wallet:manage-shared',
  'wallet:create-private',
  'category:manage',
  'budget:manage',
  'transaction:create',
  'transaction:update',
  'transaction:delete',
] as const
export type Action = (typeof ACTIONS)[number]

/** Facts about the target row, needed only for actions that depend on who created it. */
export interface AuthorizationContext {
  isCreator?: boolean
  isPrivate?: boolean
}

type TransactionModifyAction = 'transaction:update' | 'transaction:delete'

const ADMIN_ONLY_ACTIONS: readonly Action[] = [
  'household:manage-members',
  'wallet:manage-shared',
  'category:manage',
  'budget:manage',
]

const MEMBER_ACTIONS: readonly Action[] = [
  'household:read',
  'wallet:create-private',
  'transaction:create',
]

const ROLE_ACTIONS: Record<HouseholdRole, readonly Action[]> = {
  admin: [...MEMBER_ACTIONS, ...ADMIN_ONLY_ACTIONS],
  member: MEMBER_ACTIONS,
  viewer: ['household:read'],
}

function isTransactionModifyAction(action: Action): action is TransactionModifyAction {
  return action === 'transaction:update' || action === 'transaction:delete'
}

function canModifyTransaction(role: HouseholdRole, context: AuthorizationContext): boolean {
  if (role === 'viewer') return false
  // Private transactions belong to their creator alone, admins included.
  if (context.isPrivate) return context.isCreator === true
  return role === 'admin' || context.isCreator === true
}

export function can(role: HouseholdRole, action: Action, context: AuthorizationContext = {}): boolean {
  if (isTransactionModifyAction(action)) return canModifyTransaction(role, context)
  return ROLE_ACTIONS[role].includes(action)
}
