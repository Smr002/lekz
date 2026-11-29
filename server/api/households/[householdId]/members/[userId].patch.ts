import { changeRoleSchema, memberParamsSchema } from '#shared/schemas/member'
import { changeMemberRole } from '../../../../services/members.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId, userId } = await validatedParams(event, memberParamsSchema)
  const { role } = await validatedBody(event, changeRoleSchema)
  await changeMemberRole(user.id, householdId, userId, role)
  setResponseStatus(event, 204)
  return null
})
