import { and, asc, eq, gt, lte, or } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { transactions, wallets } from '../db/schema'

export type TransactionRow = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
export type TransactionPatch = Partial<
  Pick<TransactionRow, 'categoryId' | 'type' | 'amountMinor' | 'note' | 'occurredOn' | 'isPrivate' | 'deletedAt'>
> & { serverSeq: number; updatedBy: string }

/** Looks across households on purpose: a client-chosen id must never collide with another household's row. */
export async function findTransactionById(transactionId: string, executor: DbExecutor = useDb()) {
  const [row] = await executor.select().from(transactions).where(eq(transactions.id, transactionId))
  return row
}

export async function insertTransaction(values: NewTransaction, executor: DbExecutor = useDb()): Promise<TransactionRow> {
  const [row] = await executor.insert(transactions).values(values).returning()
  if (!row) throw new Error('Transaction insert returned no row')
  return row
}

export async function updateTransactionRow(
  transactionId: string,
  patch: TransactionPatch,
  executor: DbExecutor = useDb(),
): Promise<TransactionRow> {
  const [row] = await executor.update(transactions).set(patch).where(eq(transactions.id, transactionId)).returning()
  if (!row) throw new Error('Transaction update returned no row')
  return row
}

/** Rows changed in (cursor, maxSeq] that the user may see, oldest first. */
export async function listTransactionsForPull(
  householdId: string,
  userId: string,
  cursor: number,
  maxSeq: number,
  limit: number,
  executor: DbExecutor = useDb(),
): Promise<TransactionRow[]> {
  const rows = await executor
    .select({ transaction: transactions })
    .from(transactions)
    .innerJoin(wallets, and(eq(wallets.id, transactions.walletId), eq(wallets.householdId, transactions.householdId)))
    .where(
      and(
        eq(transactions.householdId, householdId),
        gt(transactions.serverSeq, cursor),
        lte(transactions.serverSeq, maxSeq),
        or(eq(wallets.isShared, true), eq(wallets.ownerId, userId)),
        or(eq(transactions.isPrivate, false), eq(transactions.createdBy, userId)),
      ),
    )
    .orderBy(asc(transactions.serverSeq))
    .limit(limit)
  return rows.map((row) => row.transaction)
}
