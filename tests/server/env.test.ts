import { describe, expect, it } from 'vitest'
import { parseEnv } from '../../server/utils/env'

const validEnv = {
  DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
  AUTH_SECRET: 'x'.repeat(32),
  APP_URL: 'http://localhost:3000',
}

describe('parseEnv', () => {
  it('accepts a valid environment and applies the pool default', () => {
    const env = parseEnv(validEnv)
    expect(env.DATABASE_POOL_MAX).toBe(5)
  })

  it('coerces DATABASE_POOL_MAX from a string', () => {
    expect(parseEnv({ ...validEnv, DATABASE_POOL_MAX: '10' }).DATABASE_POOL_MAX).toBe(10)
  })

  it('rejects a short AUTH_SECRET and names the key without leaking the value', () => {
    expect(() => parseEnv({ ...validEnv, AUTH_SECRET: 'short' })).toThrow('AUTH_SECRET')
    expect(() => parseEnv({ ...validEnv, AUTH_SECRET: 'short' })).not.toThrow(/short$/)
  })

  it('rejects a missing DATABASE_URL and an invalid APP_URL', () => {
    expect(() => parseEnv({ ...validEnv, DATABASE_URL: undefined })).toThrow('DATABASE_URL')
    expect(() => parseEnv({ ...validEnv, APP_URL: 'not a url' })).toThrow('APP_URL')
  })
})
