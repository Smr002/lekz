import { z } from 'zod'

export const householdParamsSchema = z.object({ householdId: z.uuid() })
