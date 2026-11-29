import { z } from 'zod'
import { CURRENCIES, PIVOT_CURRENCY } from '../constants/currencies'
import { NAME_MAX_LENGTH } from '../constants/limits'
import { MAX_AMOUNT_MINOR } from '../constants/money'
import { householdParamsSchema } from './household'

const RATE_CURRENCIES = CURRENCIES.filter((currency) => currency !== PIVOT_CURRENCY)

export const rateParamsSchema = householdParamsSchema

export const setRateSchema = z.object({
  currency: z.enum(RATE_CURRENCIES as [string, ...string[]]),
  rateDate: z.iso.date(),
  rateMicro: z.number().int().positive().max(MAX_AMOUNT_MINOR),
})

export const updateHouseholdSchema = z
  .object({ name: z.string().trim().min(1).max(NAME_MAX_LENGTH), baseCurrency: z.enum(CURRENCIES) })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, { message: 'Nothing to update' })

export type SetRateInput = z.infer<typeof setRateSchema>
