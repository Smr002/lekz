import { tokenQuerySchema } from '#shared/schemas/member'
import { previewInvitation } from '../../services/invitations.service'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const { token } = await validatedQuery(event, tokenQuerySchema)
  return previewInvitation(token)
})
