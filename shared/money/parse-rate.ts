import { RATE_SCALE } from './convert'

const RATE_DECIMALS = 6
const RATE_PATTERN = new RegExp(`^(\\d+)(?:[.,](\\d{1,${RATE_DECIMALS}}))?$`)

/** "98.5" or "98,5" -> 98_500_000 (micro units). Anything else, and zero, is rejected. */
export function parseRateToMicro(input: string): number | null {
  const match = RATE_PATTERN.exec(input.trim())
  if (!match) return null
  const micro = Number(match[1]) * RATE_SCALE + Number((match[2] ?? '').padEnd(RATE_DECIMALS, '0'))
  return Number.isSafeInteger(micro) && micro > 0 ? micro : null
}

export function microToInputText(rateMicro: number): string {
  return (rateMicro / RATE_SCALE).toFixed(RATE_DECIMALS).replace(/0+$/, '').replace(/\.$/, '')
}
