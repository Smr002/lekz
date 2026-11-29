import { can } from '#shared/authorization/can'
import { canRemoveMember, wouldLeaveNoAdmin } from '#shared/authorization/members'
import type { HouseholdRole } from '#shared/constants/roles'
import type { MemberDto } from '#shared/types/member'
import { useDb } from '../db/client'
import { listMembersWithUsers, markMemberRemoved, setMemberRole } from '../repositories/household-members.repository'
import { lockHousehold } from '../repositories/households.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

export async function listMembers(userId: string, householdId: string): Promise<MemberDto[]> {
  const role = await requireMembership(userId, householdId)
  const isAdmin = can(role, 'household:manage-members')
  return (await listMembersWithUsers(householdId))
    .filter((member) => member.removedAt === null)
    .map((member) => ({
      userId: member.userId,
      name: member.name,
      email: isAdmin ? member.email : null,
      role: member.role,
      isYou: member.userId === userId,
    }))
}

/** Runs a membership change under a household lock so two admins cannot both remove the last admin. */
async function changeMembership(householdId: string, targetUserId: string, nextRole: HouseholdRole | null): Promise<void> {
  await useDb().transaction(async (tx) => {
    await lockHousehold(householdId, tx)
    const members = await listMembersWithUsers(householdId, tx)
    const target = members.find((member) => member.userId === targetUserId && member.removedAt === null)
    if (!target) throw appError('NOT_FOUND')
    if (wouldLeaveNoAdmin(members, targetUserId, nextRole)) throw appError('CONFLICT')
    if (nextRole) await setMemberRole(householdId, targetUserId, nextRole, tx)
    else await markMemberRemoved(householdId, targetUserId, tx)
  })
}

export async function changeMemberRole(
  userId: string,
  householdId: string,
  targetUserId: string,
  role: HouseholdRole,
): Promise<void> {
  const actorRole = await requireMembership(userId, householdId)
  if (!can(actorRole, 'household:manage-members')) throw appError('FORBIDDEN')
  await changeMembership(householdId, targetUserId, role)
}

export async function removeMember(userId: string, householdId: string, targetUserId: string): Promise<void> {
  const actorRole = await requireMembership(userId, householdId)
  if (!canRemoveMember(actorRole, userId, targetUserId)) throw appError('FORBIDDEN')
  await changeMembership(householdId, targetUserId, null)
}
