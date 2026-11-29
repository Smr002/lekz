import { invitationParamsSchema } from '#shared/schemas/member'
import { revokeInvitation } from '../../../../services/invitations.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId, invitationId } = await validatedParams(event, invitationParamsSchema)
  await revokeInvitation(user.id, householdId, invitationId)
  setResponseStatus(event, 204)
  return null
})
