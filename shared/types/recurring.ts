import type { RecurrenceFrequency } from '../constants/recurring'
import type { TransactionType } from '../constants/transactions'

export interface RecurringRuleDto {
  id: string
  walletId: string
  categoryId: string | null
  type: TransactionType
  amountMinor: number
  note: string | null
  isPrivate: boolean
  frequency: RecurrenceFrequency
  startsOn: string
  endsOn: string | null
  nextRunOn: string | null
  createdBy: string
}
