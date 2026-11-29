import { isErrorCode } from '#shared/utils/error-code'
import type { ErrorCode } from '#shared/constants/error-codes'

interface ApiErrorBody {
  data?: { data?: { code?: unknown } }
}

/** The server error code of a failed $fetch call, or null when no response arrived (offline). */
export function apiErrorCode(error: unknown): ErrorCode | null {
  const code = (error as ApiErrorBody | null)?.data?.data?.code
  return isErrorCode(code) ? code : null
}
