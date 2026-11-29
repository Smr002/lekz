const UNIQUE_VIOLATION_CODE = '23505'

interface PostgresErrorLike {
  code?: unknown
  cause?: unknown
}

/** Drizzle wraps driver errors, so the Postgres code may sit on `cause`. */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error
  while (current && typeof current === 'object') {
    const { code, cause } = current as PostgresErrorLike
    if (code === UNIQUE_VIOLATION_CODE) return true
    current = cause
  }
  return false
}
