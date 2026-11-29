import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { DEFAULT_LOCALE } from '#shared/constants/locales'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '#shared/constants/limits'
import { useDb } from '../db/client'
import * as schema from '../db/schema'
import { ensureDefaultHousehold } from '../services/households.service'
import { getEnv } from './env'

function createAuth() {
  const env = getEnv()
  return betterAuth({
    secret: env.AUTH_SECRET,
    baseURL: env.APP_URL,
    database: drizzleAdapter(useDb(), { provider: 'pg', schema, usePlural: true, transaction: true }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    user: {
      additionalFields: {
        locale: { type: 'string', required: false, defaultValue: DEFAULT_LOCALE },
      },
    },
    advanced: { database: { generateId: 'uuid' } },
    databaseHooks: {
      user: {
        create: {
          // Runs after the signup transaction commits; listHouseholdsForUser repairs a missed run.
          after: async (user) => ensureDefaultHousehold({ id: user.id, name: user.name }),
        },
      },
    },
  })
}

type Auth = ReturnType<typeof createAuth>

let cachedAuth: Auth | undefined

export function getAuth(): Auth {
  cachedAuth ??= createAuth()
  return cachedAuth
}
