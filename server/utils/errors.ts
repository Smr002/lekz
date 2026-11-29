import type { ErrorCode } from '#shared/constants/error-codes'
import { statusForErrorCode } from './error-status'

/** The client maps `data.code` to an i18n key; the message is for logs only. */
export function appError(code: ErrorCode, message: string = code) {
  return createError({ statusCode: statusForErrorCode(code), message, data: { code } })
}
