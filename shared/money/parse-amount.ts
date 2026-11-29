import { MINOR_UNIT_DIGITS } from '../constants/money'

const AMOUNT_PATTERN = new RegExp(`^(-)?(\\d+)(?:[.,](\\d{1,${MINOR_UNIT_DIGITS}}))?$`)

/**
 * Parses a typed amount such as "1500", "1500.5" or "1500,50" into integer minor units.
 * Thousands separators are not accepted. Returns null for anything else.
 */
export function parseAmountToMinor(input: string): number | null {
  const match = AMOUNT_PATTERN.exec(input.trim())
  if (!match) return null
  const [, sign, whole = '0', fraction = ''] = match
  const minor = Number(whole + fraction.padEnd(MINOR_UNIT_DIGITS, '0'))
  if (!Number.isSafeInteger(minor)) return null
  return sign ? -minor : minor
}
