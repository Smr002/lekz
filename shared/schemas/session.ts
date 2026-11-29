import { z } from 'zod'

export const sessionUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
})

export type SessionUser = z.infer<typeof sessionUserSchema>
