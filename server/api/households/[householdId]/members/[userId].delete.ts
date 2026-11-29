import { memberParamsSchema } from '#shared/schemas/member'
import { removeMember } from '../../../../services/members.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId, userId } = await validatedParams(event, memberParamsSchema)
  await removeMember(user.id, householdId, userId)
  setResponseStatus(event, 204)
  return null
})
