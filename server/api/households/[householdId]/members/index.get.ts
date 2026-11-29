import { householdParamsSchema } from '#shared/schemas/household'
import { listMembers } from '../../../../services/members.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  return listMembers(user.id, householdId)
})
