import { tokenSchema } from '#shared/schemas/member'
import { acceptInvitation } from '../../services/invitations.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { token } = await validatedBody(event, tokenSchema)
  return acceptInvitation(user.id, token)
})
