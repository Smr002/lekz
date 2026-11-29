import { createHouseholdSchema } from '#shared/schemas/member'
import { createHouseholdForUser } from '../../services/households.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { name } = await validatedBody(event, createHouseholdSchema)
  setResponseStatus(event, 201)
  return createHouseholdForUser(user.id, name)
})
