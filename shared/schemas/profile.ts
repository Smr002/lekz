import { z } from 'zod'
import { CURRENCIES } from '../constants/currencies'
import { MAX_AMOUNT_MINOR } from '../constants/money'

/** Amount and currency go together: both set, or both null to clear the income. */
export const setIncomeSchema = z
  .object({
    amountMinor: z.number().int().min(0).max(MAX_AMOUNT_MINOR).nullable(),
    currency: z.enum(CURRENCIES).nullable(),
  })
  .refine((income) => (income.amountMinor === null) === (income.currency === null), {
    message: 'Amount and currency must be given together',
  })

export type SetIncomeInput = z.infer<typeof setIncomeSchema>
