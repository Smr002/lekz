import { householdParamsSchema } from '#shared/schemas/household'
import { updateHouseholdSchema } from '#shared/schemas/rate'
import { updateHousehold } from '../../../services/households.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  const patch = await validatedBody(event, updateHouseholdSchema)
  return updateHousehold(user.id, householdId, patch)
})
