import { z } from 'zod'

const DEFAULT_DATABASE_POOL_MAX = 5
const MIN_AUTH_SECRET_LENGTH = 32

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  DATABASE_POOL_MAX: z.coerce.number().int().positive().default(DEFAULT_DATABASE_POOL_MAX),
  AUTH_SECRET: z.string().min(MIN_AUTH_SECRET_LENGTH),
  APP_URL: z.url(),
  /** Enables the scheduled-jobs endpoint; leave unset to disable it. */
  CRON_SECRET: z.string().min(MIN_AUTH_SECRET_LENGTH).optional(),
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source)
  if (!result.success) {
    const invalidKeys = result.error.issues.map((issue) => issue.path.join('.')).join(', ')
    throw new Error(`Invalid environment configuration: ${invalidKeys}`)
  }
  return result.data
}

let cachedEnv: Env | undefined

export function getEnv(): Env {
  cachedEnv ??= parseEnv(process.env)
  return cachedEnv
}
