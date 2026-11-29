import type { HouseholdRole } from '../constants/roles'

export interface MemberState {
  userId: string
  role: HouseholdRole
  removedAt: Date | null
}

/**
 * True when applying the change would leave the household without an active admin.
 * `nextRole` null means the member is removed.
 */
export function wouldLeaveNoAdmin(members: MemberState[], targetUserId: string, nextRole: HouseholdRole | null): boolean {
  const activeAdmins = members.filter((member) => member.removedAt === null && member.role === 'admin')
  const target = activeAdmins.find((member) => member.userId === targetUserId)
  if (!target) return false
  return nextRole !== 'admin' && activeAdmins.length === 1
}

/** Admins manage everyone; any member may remove themselves (leave). */
export function canRemoveMember(actorRole: HouseholdRole, actorId: string, targetUserId: string): boolean {
  return actorId === targetUserId || actorRole === 'admin'
}
