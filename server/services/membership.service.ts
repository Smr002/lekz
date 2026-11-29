import { activeRole } from '#shared/authorization/membership'
import type { HouseholdRole } from '#shared/constants/roles'
import { findMembership } from '../repositories/household-members.repository'
import { appError } from '../utils/errors'

/** Entry point of every household-scoped service call. Returns the caller's role or throws FORBIDDEN. */
export async function requireMembership(userId: string, householdId: string): Promise<HouseholdRole> {
  const role = activeRole(await findMembership(householdId, userId))
  if (!role) throw appError('FORBIDDEN')
  return role
}
