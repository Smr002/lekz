import { pgEnum } from 'drizzle-orm/pg-core'
import { TRANSACTION_TYPES } from '../../../shared/constants/transactions'

// Lives in its own file so transactions and recurring rules can both use it without importing each other at load time.
export const transactionType = pgEnum('transaction_type', TRANSACTION_TYPES)
