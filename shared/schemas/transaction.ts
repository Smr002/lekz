import { z } from 'zod'
import { MAX_AMOUNT_MINOR } from '../constants/money'
import { NOTE_MAX_LENGTH } from '../constants/limits'
import { SYNC_PUSH_MAX_CHANGES } from '../constants/sync'
import { TRANSACTION_TYPES } from '../constants/transactions'
import { householdParamsSchema } from './household'

/** One client-side change to a transaction. `deleted` turns it into a tombstone. */
export const transactionChangeSchema = z.object({
  id: z.uuid(),
  walletId: z.uuid(),
  categoryId: z.uuid().nullable(),
  type: z.enum(TRANSACTION_TYPES),
  amountMinor: z.number().int().positive().max(MAX_AMOUNT_MINOR),
  note: z.string().trim().max(NOTE_MAX_LENGTH).nullable(),
  occurredOn: z.iso.date(),
  isPrivate: z.boolean(),
  deleted: z.boolean(),
})

export const pushRequestSchema = z.object({
  changes: z.array(transactionChangeSchema).min(1).max(SYNC_PUSH_MAX_CHANGES),
})

export const pullQuerySchema = z.object({
  cursor: z.coerce.number().int().min(0).default(0),
})

export const syncParamsSchema = householdParamsSchema

export type TransactionChange = z.infer<typeof transactionChangeSchema>
export type PushRequest = z.infer<typeof pushRequestSchema>
