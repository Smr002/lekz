// The only file that knows which Postgres driver is used.
// Swapping the driver (or the hosting provider) means changing this file alone.
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getEnv } from '../utils/env'
import * as schema from './schema'

function createDb() {
  const env = getEnv()
  const pool = new Pool({ connectionString: env.DATABASE_URL, max: env.DATABASE_POOL_MAX })
  return drizzle({ client: pool, schema, casing: 'snake_case' })
}

export type Db = ReturnType<typeof createDb>
export type DbTransaction = Parameters<Parameters<Db['transaction']>[0]>[0]
/** Repositories accept either, so a service can group several calls in one transaction. */
export type DbExecutor = Db | DbTransaction

let cachedDb: Db | undefined

export function useDb(): Db {
  cachedDb ??= createDb()
  return cachedDb
}
