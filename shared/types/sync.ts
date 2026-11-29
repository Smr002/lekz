import type { SyncRejectionReason } from '../constants/sync'
import type { CategoryDto } from './category'
import type { TransactionDto } from './transaction'
import type { WalletDto } from './wallet'

export type Synced<Dto> = Dto & { serverSeq: number; deleted: boolean }

export type PushResult =
  | { id: string; status: 'applied'; transaction: Synced<TransactionDto> }
  | { id: string; status: 'rejected'; reason: SyncRejectionReason; transaction: Synced<TransactionDto> | null }

export interface PushResponse {
  results: PushResult[]
}

export interface PullResponse {
  transactions: Synced<TransactionDto>[]
  wallets: Synced<WalletDto>[]
  categories: Synced<CategoryDto>[]
  nextCursor: number
  hasMore: boolean
}
