// Imports from shared/ are relative because drizzle-kit does not resolve the #shared alias.
// Tables required by better-auth, with our conventions: plural names and uuid ids.
// With generateId "uuid", better-auth leaves id generation to the database, hence defaultRandom().
import { sql } from 'drizzle-orm'
import { bigint, boolean, check, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import type { Currency } from '../../../shared/constants/currencies'
import { DEFAULT_LOCALE, type Locale } from '../../../shared/constants/locales'
import { createdAt, currencyCheck, localeCheck, updatedAt } from './_helpers'

export const users = pgTable(
  'users',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    email: text().notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    locale: text().$type<Locale>().notNull().default(DEFAULT_LOCALE),
    /** Optional, private to the person; amount and currency are set together or not at all. */
    monthlyIncomeMinor: bigint({ mode: 'number' }),
    monthlyIncomeCurrency: text().$type<Currency>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    localeCheck('users_locale_valid', t.locale),
    currencyCheck('users_income_currency_valid', t.monthlyIncomeCurrency),
    check('users_income_non_negative', sql`${t.monthlyIncomeMinor} >= 0`),
    check('users_income_pair', sql`(${t.monthlyIncomeMinor} IS NULL) = (${t.monthlyIncomeCurrency} IS NULL)`),
  ],
)

export const sessions = pgTable(
  'sessions',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text().notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
)

export const accounts = pgTable(
  'accounts',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accountId: text().notNull(),
    providerId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('accounts_user_idx').on(t.userId)],
)

export const verifications = pgTable(
  'verifications',
  {
    id: uuid().primaryKey().defaultRandom(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('verifications_identifier_idx').on(t.identifier)],
)
