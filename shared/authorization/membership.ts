import type { HouseholdRole } from '../constants/roles'

export interface MembershipRecord {
  role: HouseholdRole
  removedAt: Date | null
}

/** The role a user currently holds in a household, or null when they have no access. */
export function activeRole(membership: MembershipRecord | undefined): HouseholdRole | null {
  if (!membership || membership.removedAt !== null) return null
  return membership.role
}
