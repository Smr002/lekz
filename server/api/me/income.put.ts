import { setIncomeSchema } from '#shared/schemas/profile'
import { setIncome } from '../../services/profile.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const input = await validatedBody(event, setIncomeSchema)
  return setIncome(user.id, input)
})
