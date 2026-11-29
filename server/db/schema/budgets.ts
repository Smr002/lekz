import { sql } from 'drizzle-orm'
import { bigint, check, date, foreignKey, index, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import type { Currency } from '../../../shared/constants/currencies'
import { currencyCheck, syncColumns } from './_helpers'
import { categories } from './categories'

export const budgets = pgTable(
  'budgets',
  {
    id: uuid().primaryKey(),
    householdId: uuid().notNull(),
    categoryId: uuid().notNull(),
    currency: text().$type<Currency>().notNull(),
    /** 0 means "no budget from validFrom onward", so earlier months keep their history. */
    amountMinor: bigint({ mode: 'number' }).notNull(),
    validFrom: date().notNull(),
    ...syncColumns(),
  },
  (t) => [
    foreignKey({ columns: [t.categoryId, t.householdId], foreignColumns: [categories.id, categories.householdId] }),
    currencyCheck('budgets_currency_valid', t.currency),
    check('budgets_amount_non_negative', sql`${t.amountMinor} >= 0`),
    check('budgets_first_of_month', sql`extract(day FROM ${t.validFrom}) = 1`),
    uniqueIndex('budgets_unique_per_month')
      .on(t.householdId, t.categoryId, t.currency, t.validFrom)
      .where(sql`${t.deletedAt} IS NULL`),
    index('budgets_sync_idx').on(t.householdId, t.serverSeq),
  ],
)
