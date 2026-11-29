import { listHouseholdsForUser } from '../../services/households.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listHouseholdsForUser(user)
})
