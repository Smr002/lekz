import { bigint, index, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { DEFAULT_BASE_CURRENCY, type Currency } from '../../../shared/constants/currencies'
import { HOUSEHOLD_ROLES } from '../../../shared/constants/roles'
import { users } from './auth'
import { createdAt, currencyCheck, updatedAt } from './_helpers'

export const householdRole = pgEnum('household_role', HOUSEHOLD_ROLES)

export const households = pgTable(
  'households',
  {
    id: uuid().primaryKey(),
    name: text().notNull(),
    baseCurrency: text().$type<Currency>().notNull().default(DEFAULT_BASE_CURRENCY),
    /** Sync counter: reserved in blocks by every write to synced tables. */
    changeSeq: bigint({ mode: 'number' }).notNull().default(0),
    /** Highest sequence whose tombstones were purged; older cursors must resync. */
    purgedThroughSeq: bigint({ mode: 'number' }).notNull().default(0),
    createdBy: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [currencyCheck('households_base_currency_valid', t.baseCurrency)],
)

export const householdMembers = pgTable(
  'household_members',
  {
    householdId: uuid()
      .notNull()
      .references(() => households.id, { onDelete: 'cascade' }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    role: householdRole().notNull(),
    joinedAt: createdAt(),
    removedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.householdId, t.userId] }),
    index('household_members_user_idx').on(t.userId),
  ],
)
