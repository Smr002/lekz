import type { HouseholdRole } from '../constants/roles'

export const ACTIONS = [
  'household:read',
  'household:manage-members',
  'wallet:manage-shared',
  'wallet:create-private',
  'category:manage',
  'budget:manage',
  'rates:manage',
  'transaction:create',
  'transaction:update',
  'transaction:delete',
  'recurring:create',
  'recurring:delete',
] as const
export type Action = (typeof ACTIONS)[number]

/** Facts about the target row, needed only for actions that depend on who created it. */
export interface AuthorizationContext {
  isCreator?: boolean
  isPrivate?: boolean
}

type OwnedAction = 'transaction:update' | 'transaction:delete' | 'recurring:delete'

const ADMIN_ONLY_ACTIONS: readonly Action[] = [
  'household:manage-members',
  'wallet:manage-shared',
  'category:manage',
  'budget:manage',
  'rates:manage',
]

const MEMBER_ACTIONS: readonly Action[] = [
  'household:read',
  'wallet:create-private',
  'transaction:create',
  'recurring:create',
]

const ROLE_ACTIONS: Record<HouseholdRole, readonly Action[]> = {
  admin: [...MEMBER_ACTIONS, ...ADMIN_ONLY_ACTIONS],
  member: MEMBER_ACTIONS,
  viewer: ['household:read'],
}

function isOwnedAction(action: Action): action is OwnedAction {
  return action === 'transaction:update' || action === 'transaction:delete' || action === 'recurring:delete'
}

function canModifyOwned(role: HouseholdRole, context: AuthorizationContext): boolean {
  if (role === 'viewer') return false
  // Private rows belong to their creator alone, admins included.
  if (context.isPrivate) return context.isCreator === true
  return role === 'admin' || context.isCreator === true
}

export function can(role: HouseholdRole, action: Action, context: AuthorizationContext = {}): boolean {
  if (isOwnedAction(action)) return canModifyOwned(role, context)
  return ROLE_ACTIONS[role].includes(action)
}
