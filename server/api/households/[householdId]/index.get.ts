import { householdParamsSchema } from '#shared/schemas/household'
import { getHouseholdForMember } from '../../../services/households.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  return getHouseholdForMember(user.id, householdId)
})
