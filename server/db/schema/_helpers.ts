import { sql } from 'drizzle-orm'
import { bigint, check, timestamp, type AnyPgColumn } from 'drizzle-orm/pg-core'
import { CURRENCIES } from '../../../shared/constants/currencies'
import { LOCALES } from '../../../shared/constants/locales'

export const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow()
export const updatedAt = () =>
  timestamp({ withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date())

/** Columns every synced table carries; `serverSeq` is reserved from the household counter. */
export const syncColumns = () => ({
  serverSeq: bigint({ mode: 'number' }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  deletedAt: timestamp({ withTimezone: true }),
})

// DDL cannot contain bind parameters, so the literals are inlined. Values come from
// our own constants, never from user input.
function inList(column: AnyPgColumn, values: readonly string[]) {
  const literals = values.map((value) => sql.raw(`'${value}'`))
  return sql`${column} IN (${sql.join(literals, sql.raw(', '))})`
}

export const currencyCheck = (name: string, column: AnyPgColumn) => check(name, inList(column, CURRENCIES))
export const localeCheck = (name: string, column: AnyPgColumn) => check(name, inList(column, LOCALES))
