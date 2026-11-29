import { describe, expect, it } from 'vitest'
import { ERROR_CODES } from '#shared/constants/error-codes'
import { statusForErrorCode } from '../../server/utils/error-status'

describe('statusForErrorCode', () => {
  it('maps every error code to an HTTP error status', () => {
    for (const code of ERROR_CODES) {
      expect(statusForErrorCode(code)).toBeGreaterThanOrEqual(400)
    }
  })

  it('uses the expected status for authorization errors', () => {
    expect(statusForErrorCode('UNAUTHENTICATED')).toBe(401)
    expect(statusForErrorCode('FORBIDDEN')).toBe(403)
  })
})
