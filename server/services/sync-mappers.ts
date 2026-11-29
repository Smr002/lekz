import type { Synced } from '#shared/types/sync'
import type { BudgetDto } from '#shared/types/budget'
import type { RateDto } from '#shared/types/rate'
import type { CategoryDto } from '#shared/types/category'
import type { TransactionDto } from '#shared/types/transaction'
import type { WalletDto } from '#shared/types/wallet'
import type { BudgetRow } from '../repositories/budgets.repository'
import type { RateRow } from '../repositories/rates.repository'
import type { CategoryRow } from '../repositories/categories.repository'
import type { TransactionRow } from '../repositories/transactions.repository'
import type { WalletRow } from '../repositories/wallets.repository'

export function toSyncedTransaction(row: TransactionRow): Synced<TransactionDto> {
  return {
    id: row.id,
    walletId: row.walletId,
    categoryId: row.categoryId,
    type: row.type,
    amountMinor: row.amountMinor,
    note: row.note,
    occurredOn: row.occurredOn,
    isPrivate: row.isPrivate,
    createdBy: row.createdBy,
    serverSeq: row.serverSeq,
    deleted: row.deletedAt !== null,
  }
}

export function toSyncedWallet(row: WalletRow): Synced<WalletDto> {
  return {
    id: row.id,
    name: row.name,
    currency: row.currency,
    openingBalanceMinor: row.openingBalanceMinor,
    isShared: row.isShared,
    ownerId: row.ownerId,
    archivedAt: row.archivedAt?.toISOString() ?? null,
    serverSeq: row.serverSeq,
    deleted: row.deletedAt !== null,
  }
}

export function toSyncedCategory(row: CategoryRow): Synced<CategoryDto> {
  return { id: row.id, name: row.name, kind: row.kind, serverSeq: row.serverSeq, deleted: row.deletedAt !== null }
}

export function toSyncedBudget(row: BudgetRow): Synced<BudgetDto> {
  return {
    id: row.id,
    categoryId: row.categoryId,
    currency: row.currency,
    amountMinor: row.amountMinor,
    validFrom: row.validFrom,
    serverSeq: row.serverSeq,
    deleted: row.deletedAt !== null,
  }
}

export function toSyncedRate(row: RateRow): Synced<RateDto> {
  return {
    id: row.id,
    currency: row.currency,
    rateDate: row.rateDate,
    rateMicro: row.rateMicro,
    serverSeq: row.serverSeq,
    deleted: row.deletedAt !== null,
  }
}
