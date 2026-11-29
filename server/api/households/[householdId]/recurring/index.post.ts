import { householdParamsSchema } from '#shared/schemas/household'
import { createRecurringSchema } from '#shared/schemas/recurring'
import { createRule } from '../../../../services/recurring.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, householdParamsSchema)
  const input = await validatedBody(event, createRecurringSchema)
  setResponseStatus(event, 201)
  return createRule(user.id, householdId, input)
})
