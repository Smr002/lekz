import { z } from 'zod'
import { CURRENCIES } from '../constants/currencies'
import { MAX_AMOUNT_MINOR } from '../constants/money'
import { NAME_MAX_LENGTH } from '../constants/limits'
import { householdParamsSchema } from './household'

const nameSchema = z.string().trim().min(1).max(NAME_MAX_LENGTH)
const amountMinorSchema = z.number().int().min(-MAX_AMOUNT_MINOR).max(MAX_AMOUNT_MINOR)

export const walletParamsSchema = householdParamsSchema.extend({ walletId: z.uuid() })

export const createWalletSchema = z.object({
  name: nameSchema,
  currency: z.enum(CURRENCIES),
  openingBalanceMinor: amountMinorSchema.default(0),
  isShared: z.boolean(),
})

/** Currency and sharing are fixed at creation, so they are not part of an update. */
export const updateWalletSchema = z
  .object({
    name: nameSchema,
    openingBalanceMinor: amountMinorSchema,
    archived: z.boolean(),
  })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, { message: 'Nothing to update' })

export type CreateWalletInput = z.infer<typeof createWalletSchema>
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>
