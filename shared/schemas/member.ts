import { z } from 'zod'
import { HOUSEHOLD_ROLES } from '../constants/roles'
import { NAME_MAX_LENGTH } from '../constants/limits'
import { householdParamsSchema } from './household'

export const createHouseholdSchema = z.object({ name: z.string().trim().min(1).max(NAME_MAX_LENGTH) })
export const memberParamsSchema = householdParamsSchema.extend({ userId: z.uuid() })
export const changeRoleSchema = z.object({ role: z.enum(HOUSEHOLD_ROLES) })

export const invitationParamsSchema = householdParamsSchema.extend({ invitationId: z.uuid() })
export const createInvitationSchema = z.object({ role: z.enum(HOUSEHOLD_ROLES) })
export const tokenSchema = z.object({ token: z.string().min(16).max(128) })
export const tokenQuerySchema = tokenSchema

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>
