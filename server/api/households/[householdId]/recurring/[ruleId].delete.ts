import { recurringParamsSchema } from '#shared/schemas/recurring'
import { deleteRule } from '../../../../services/recurring.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId, ruleId } = await validatedParams(event, recurringParamsSchema)
  await deleteRule(user.id, householdId, ruleId)
  setResponseStatus(event, 204)
  return null
})
