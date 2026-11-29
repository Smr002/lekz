import { pullQuerySchema, syncParamsSchema } from '#shared/schemas/transaction'
import { pullChanges } from '../../../../services/sync-pull.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, syncParamsSchema)
  const { cursor } = await validatedQuery(event, pullQuerySchema)
  return pullChanges(user.id, householdId, cursor)
})
