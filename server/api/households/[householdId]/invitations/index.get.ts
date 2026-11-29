import { householdParamsSchema } from '#shared/schemas/household'
import { listInvitations } from '../../../../services/invitations.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  return listInvitations(user.id, householdId)
})
