import { sql } from 'drizzle-orm'
import { bigint, boolean, check, index, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import type { Currency } from '../../../shared/constants/currencies'
import { users } from './auth'
import { currencyCheck, syncColumns } from './_helpers'
import { households } from './households'

export const wallets = pgTable(
  'wallets',
  {
    id: uuid().primaryKey(),
    householdId: uuid()
      .notNull()
      .references(() => households.id, { onDelete: 'restrict' }),
    /** Null for shared wallets; the only person who can see a private wallet. */
    ownerId: uuid().references(() => users.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    currency: text().$type<Currency>().notNull(),
    openingBalanceMinor: bigint({ mode: 'number' }).notNull().default(0),
    isShared: boolean().notNull(),
    archivedAt: timestamp({ withTimezone: true }),
    ...syncColumns(),
  },
  (t) => [
    // Target for composite FKs, so rows in other tables cannot point across households.
    unique('wallets_id_household_uq').on(t.id, t.householdId),
    check('wallets_owner_if_private', sql`${t.isShared} OR ${t.ownerId} IS NOT NULL`),
    currencyCheck('wallets_currency_valid', t.currency),
    index('wallets_sync_idx').on(t.householdId, t.serverSeq),
  ],
)
