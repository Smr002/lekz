import { sql } from 'drizzle-orm'
import { index, pgEnum, pgTable, text, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { CATEGORY_KINDS } from '../../../shared/constants/categories'
import { syncColumns } from './_helpers'
import { households } from './households'

export const categoryKind = pgEnum('category_kind', CATEGORY_KINDS)

export const categories = pgTable(
  'categories',
  {
    id: uuid().primaryKey(),
    householdId: uuid()
      .notNull()
      .references(() => households.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    kind: categoryKind().notNull(),
    ...syncColumns(),
  },
  (t) => [
    unique('categories_id_household_uq').on(t.id, t.householdId),
    uniqueIndex('categories_name_uq')
      .on(t.householdId, t.kind, sql`lower(${t.name})`)
      .where(sql`${t.deletedAt} IS NULL`),
    index('categories_sync_idx').on(t.householdId, t.serverSeq),
  ],
)
