import { sql } from 'drizzle-orm'
import { bigint, check, date, index, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import type { Currency } from '../../../shared/constants/currencies'
import { currencyCheck, syncColumns } from './_helpers'
import { households } from './households'

// Entered by household admins, so rates are scoped to the household and travel with the normal sync.
export const exchangeRates = pgTable(
  'exchange_rates',
  {
    id: uuid().primaryKey(),
    householdId: uuid()
      .notNull()
      .references(() => households.id, { onDelete: 'restrict' }),
    currency: text().$type<Currency>().notNull(),
    rateDate: date().notNull(),
    /** 1 unit of `currency` in ALL, times 1,000,000: exact integers instead of floats. */
    rateMicro: bigint({ mode: 'number' }).notNull(),
    ...syncColumns(),
  },
  (t) => [
    currencyCheck('exchange_rates_currency_valid', t.currency),
    check('exchange_rates_not_pivot', sql`${t.currency} <> 'ALL'`),
    check('exchange_rates_positive', sql`${t.rateMicro} > 0`),
    uniqueIndex('exchange_rates_unique_per_day')
      .on(t.householdId, t.currency, t.rateDate)
      .where(sql`${t.deletedAt} IS NULL`),
    index('exchange_rates_sync_idx').on(t.householdId, t.serverSeq),
  ],
)
