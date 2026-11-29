import { z } from 'zod'
import { MAX_AMOUNT_MINOR } from '../constants/money'
import { NOTE_MAX_LENGTH } from '../constants/limits'
import { RECURRENCE_FREQUENCIES } from '../constants/recurring'
import { TRANSACTION_TYPES } from '../constants/transactions'
import { householdParamsSchema } from './household'

export const recurringParamsSchema = householdParamsSchema.extend({ ruleId: z.uuid() })

export const createRecurringSchema = z
  .object({
    walletId: z.uuid(),
    categoryId: z.uuid().nullable(),
    type: z.enum(TRANSACTION_TYPES),
    amountMinor: z.number().int().positive().max(MAX_AMOUNT_MINOR),
    note: z.string().trim().max(NOTE_MAX_LENGTH).nullable(),
    isPrivate: z.boolean(),
    frequency: z.enum(RECURRENCE_FREQUENCIES),
    startsOn: z.iso.date(),
    endsOn: z.iso.date().nullable(),
  })
  .refine((rule) => rule.endsOn === null || rule.endsOn >= rule.startsOn, { path: ['endsOn'], message: 'End before start' })

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>
