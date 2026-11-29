import { createHash, randomBytes } from 'node:crypto'
import { can } from '#shared/authorization/can'
import { activeRole } from '#shared/authorization/membership'
import { INVITATION_TTL_DAYS } from '#shared/constants/limits'
import type { CreateInvitationInput } from '#shared/schemas/member'
import type { HouseholdSummary } from '#shared/types/household'
import type { CreatedInvitationDto, InvitationDto, InvitationPreviewDto } from '#shared/types/member'
import { newId } from '#shared/utils/id'
import { useDb } from '../db/client'
import { findMembership, upsertActiveMember } from '../repositories/household-members.repository'
import { findHouseholdById } from '../repositories/households.repository'
import {
  consumeInvitation,
  findOpenInvitationByHash,
  insertInvitation,
  listOpenInvitations,
  revokeInvitationRow,
} from '../repositories/invitations.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

const TOKEN_BYTES = 32
const MS_PER_DAY = 86_400_000

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex')

async function requireAdmin(userId: string, householdId: string): Promise<void> {
  const role = await requireMembership(userId, householdId)
  if (!can(role, 'household:manage-members')) throw appError('FORBIDDEN')
}

export async function createInvitation(
  userId: string,
  householdId: string,
  input: CreateInvitationInput,
): Promise<CreatedInvitationDto> {
  await requireAdmin(userId, householdId)
  const token = randomBytes(TOKEN_BYTES).toString('base64url')
  const row = await insertInvitation({
    id: newId(),
    householdId,
    tokenHash: hashToken(token),
    role: input.role,
    createdBy: userId,
    expiresAt: new Date(Date.now() + INVITATION_TTL_DAYS * MS_PER_DAY),
  })
  return { id: row.id, role: row.role, expiresAt: row.expiresAt.toISOString(), token }
}

export async function listInvitations(userId: string, householdId: string): Promise<InvitationDto[]> {
  await requireAdmin(userId, householdId)
  return (await listOpenInvitations(householdId)).map((row) => ({
    id: row.id,
    role: row.role,
    expiresAt: row.expiresAt.toISOString(),
  }))
}

export async function revokeInvitation(userId: string, householdId: string, invitationId: string): Promise<void> {
  await requireAdmin(userId, householdId)
  if (!(await revokeInvitationRow(householdId, invitationId))) throw appError('NOT_FOUND')
}

/** Any signed-in user holding the token may preview it; the token is the secret. */
export async function previewInvitation(token: string): Promise<InvitationPreviewDto> {
  const invitation = await findOpenInvitationByHash(hashToken(token))
  if (!invitation) throw appError('NOT_FOUND')
  return { householdName: invitation.householdName, role: invitation.role }
}

export async function acceptInvitation(userId: string, token: string): Promise<HouseholdSummary> {
  return useDb().transaction(async (tx) => {
    const invitation = await findOpenInvitationByHash(hashToken(token), tx)
    if (!invitation) throw appError('NOT_FOUND')
    // Someone who is already a member keeps their role and does not burn the invitation.
    if (activeRole(await findMembership(invitation.householdId, userId, tx))) throw appError('CONFLICT')
    if (!(await consumeInvitation(invitation.id, userId, tx))) throw appError('NOT_FOUND')
    await upsertActiveMember({ householdId: invitation.householdId, userId, role: invitation.role }, tx)
    const household = await findHouseholdById(invitation.householdId, tx)
    if (!household) throw appError('NOT_FOUND')
    return { id: household.id, name: household.name, baseCurrency: household.baseCurrency, role: invitation.role }
  })
}
