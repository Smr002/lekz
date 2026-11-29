import type { HouseholdRole } from '../constants/roles'

export interface MemberDto {
  userId: string
  name: string
  /** Only admins receive other members' emails. */
  email: string | null
  role: HouseholdRole
  isYou: boolean
}

export interface InvitationDto {
  id: string
  role: HouseholdRole
  expiresAt: string
}

export interface CreatedInvitationDto extends InvitationDto {
  /** Shown once; only its hash is stored. */
  token: string
}

export interface InvitationPreviewDto {
  householdName: string
  role: HouseholdRole
}
