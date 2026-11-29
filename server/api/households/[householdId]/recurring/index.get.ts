import { householdParamsSchema } from '#shared/schemas/household'
import { listRules } from '../../../../services/recurring.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  return listRules(user.id, householdId)
})
