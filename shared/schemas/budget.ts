import { z } from 'zod'
import { CURRENCIES } from '../constants/currencies'
import { MAX_AMOUNT_MINOR } from '../constants/money'
import { householdParamsSchema } from './household'

const FIRST_OF_MONTH = /^\d{4}-(0[1-9]|1[0-2])-01$/

export const budgetParamsSchema = householdParamsSchema

/** Setting 0 means "no budget from this month on", which keeps earlier months intact. */
export const setBudgetSchema = z.object({
  categoryId: z.uuid(),
  currency: z.enum(CURRENCIES),
  amountMinor: z.number().int().min(0).max(MAX_AMOUNT_MINOR),
  validFrom: z.string().regex(FIRST_OF_MONTH),
})

export type SetBudgetInput = z.infer<typeof setBudgetSchema>
