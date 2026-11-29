import { rateParamsSchema, setRateSchema } from '#shared/schemas/rate'
import { setRate } from '../../../services/rates.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, rateParamsSchema)
  const input = await validatedBody(event, setRateSchema)
  return setRate(user.id, householdId, input)
})
