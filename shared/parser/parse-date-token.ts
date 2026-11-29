import { DAY_BEFORE_YESTERDAY_WORDS, TODAY_WORDS, YESTERDAY_WORDS } from '../constants/keywords'
import { normalizeWord } from './normalize'

const DAY_AND_MONTH = /^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2}|\d{4}))?$/
const TWO_DIGIT_YEAR_BASE = 2000
const MS_PER_DAY = 86_400_000

function toIso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day))
  const isReal = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return isReal ? date.toISOString().slice(0, 10) : null
}

export function shiftDays(isoDate: string, days: number): string {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * MS_PER_DAY).toISOString().slice(0, 10)
}

/** Understands sot, dje, pardje and dd/mm[/yy[yy]]. A day/month in the future means last year. */
export function parseDateToken(token: string, today: string): string | null {
  const word = normalizeWord(token)
  if ((TODAY_WORDS as readonly string[]).includes(word)) return today
  if ((YESTERDAY_WORDS as readonly string[]).includes(word)) return shiftDays(today, -1)
  if ((DAY_BEFORE_YESTERDAY_WORDS as readonly string[]).includes(word)) return shiftDays(today, -2)

  const match = DAY_AND_MONTH.exec(token)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  const todayYear = Number(today.slice(0, 4))
  if (match[3]) {
    const year = match[3].length === 2 ? TWO_DIGIT_YEAR_BASE + Number(match[3]) : Number(match[3])
    return toIso(year, month, day)
  }
  const thisYear = toIso(todayYear, month, day)
  if (thisYear && thisYear > today) return toIso(todayYear - 1, month, day)
  return thisYear
}
