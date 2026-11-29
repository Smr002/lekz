import { timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { getEnv } from './env'
import { appError } from './errors'

const BEARER_PREFIX = 'Bearer '

/** Scheduled jobs call with `Authorization: Bearer <CRON_SECRET>`; without a configured secret they are off. */
export function requireCronSecret(event: H3Event): void {
  const secret = getEnv().CRON_SECRET
  if (!secret) throw appError('NOT_FOUND')
  const header = getRequestHeader(event, 'authorization') ?? ''
  const provided = header.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length) : ''
  const expected = Buffer.from(secret)
  const actual = Buffer.from(provided)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) throw appError('UNAUTHENTICATED')
}
