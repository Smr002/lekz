import type { TransactionType } from '../constants/transactions'

export interface TransactionDto {
  id: string
  walletId: string
  categoryId: string | null
  type: TransactionType
  amountMinor: number
  note: string | null
  occurredOn: string
  isPrivate: boolean
  createdBy: string
}
