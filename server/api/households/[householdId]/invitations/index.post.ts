import { householdParamsSchema } from '#shared/schemas/household'
import { createInvitationSchema } from '#shared/schemas/member'
import { createInvitation } from '../../../../services/invitations.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  const input = await validatedBody(event, createInvitationSchema)
  setResponseStatus(event, 201)
  return createInvitation(user.id, householdId, input)
})
