import { getIncome } from '../../services/profile.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return getIncome(user.id)
})
