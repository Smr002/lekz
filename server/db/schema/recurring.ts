import { sql } from 'drizzle-orm'
import { bigint, boolean, check, date, foreignKey, index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { RECURRENCE_FREQUENCIES } from '../../../shared/constants/recurring'
import { users } from './auth'
import { createdAt, updatedAt } from './_helpers'
import { categories } from './categories'
import { transactionType } from './transaction-type'
import { wallets } from './wallets'

export const recurrenceFrequency = pgEnum('recurrence_frequency', RECURRENCE_FREQUENCIES)

// Rules are edited online only, so unlike synced tables they carry no server sequence.
export const recurringRules = pgTable(
  'recurring_rules',
  {
    id: uuid().primaryKey(),
    householdId: uuid().notNull(),
    walletId: uuid().notNull(),
    categoryId: uuid(),
    type: transactionType().notNull(),
    amountMinor: bigint({ mode: 'number' }).notNull(),
    note: text(),
    isPrivate: boolean().notNull().default(false),
    frequency: recurrenceFrequency().notNull(),
    startsOn: date().notNull(),
    endsOn: date(),
    /** The next date to generate; null once the rule has finished. */
    nextRunOn: date(),
    createdBy: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    foreignKey({ columns: [t.walletId, t.householdId], foreignColumns: [wallets.id, wallets.householdId] }),
    foreignKey({ columns: [t.categoryId, t.householdId], foreignColumns: [categories.id, categories.householdId] }),
    check('recurring_amount_positive', sql`${t.amountMinor} > 0`),
    index('recurring_due_idx').on(t.nextRunOn).where(sql`${t.deletedAt} IS NULL AND ${t.nextRunOn} IS NOT NULL`),
    index('recurring_household_idx').on(t.householdId),
  ],
)

