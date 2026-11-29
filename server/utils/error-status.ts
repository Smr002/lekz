import type { ErrorCode } from '#shared/constants/error-codes'

const STATUS_BY_ERROR_CODE: Record<ErrorCode, number> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RESYNC_REQUIRED: 410,
  VALIDATION_FAILED: 422,
  INTERNAL: 500,
}

export function statusForErrorCode(code: ErrorCode): number {
  return STATUS_BY_ERROR_CODE[code]
}
