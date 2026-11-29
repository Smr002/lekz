import { pushRequestSchema, syncParamsSchema } from '#shared/schemas/transaction'
import { pushChanges } from '../../../../services/sync-push.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, syncParamsSchema)
  const { changes } = await validatedBody(event, pushRequestSchema)
  return pushChanges(user.id, householdId, changes)
})
