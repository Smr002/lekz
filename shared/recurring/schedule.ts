import type { RecurrenceFrequency } from '../constants/recurring'
import { shiftDays } from '../parser/parse-date-token'

const DAYS_IN_WEEK = 7
const MONTHS_PER_YEAR = 12

export interface ScheduledRule {
  frequency: RecurrenceFrequency
  startsOn: string
  /** The next date still to be generated, or null once the rule has finished. */
  nextRunOn: string | null
  endsOn: string | null
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function format(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** The date after `current`. Monthly and yearly rules keep the day of `anchor`, clamped to short months. */
export function nextOccurrence(current: string, frequency: RecurrenceFrequency, anchor: string): string {
  if (frequency === 'weekly') return shiftDays(current, DAYS_IN_WEEK)
  const anchorDay = Number(anchor.slice(8, 10))
  const year = Number(current.slice(0, 4))
  const month = Number(current.slice(5, 7))
  if (frequency === 'yearly') {
    const anchorMonth = Number(anchor.slice(5, 7))
    return format(year + 1, anchorMonth, Math.min(anchorDay, daysInMonth(year + 1, anchorMonth)))
  }
  const index = year * MONTHS_PER_YEAR + month
  // `index` counts months from year 0 with January as 1, so integer division moves into the next year after December.
  const nextYear = Math.floor(index / MONTHS_PER_YEAR)
  const nextMonth = (index % MONTHS_PER_YEAR) + 1
  return format(nextYear, nextMonth, Math.min(anchorDay, daysInMonth(nextYear, nextMonth)))
}

const isWithinEnd = (date: string, endsOn: string | null): boolean => endsOn === null || date <= endsOn

/** The dates to generate up to and including `today`, and where the rule continues afterwards. */
export function dueOccurrences(rule: ScheduledRule, today: string, maxCount: number): { dates: string[]; nextRunOn: string | null } {
  const dates: string[] = []
  let cursor = rule.nextRunOn
  while (cursor !== null && cursor <= today && isWithinEnd(cursor, rule.endsOn) && dates.length < maxCount) {
    dates.push(cursor)
    cursor = nextOccurrence(cursor, rule.frequency, rule.startsOn)
  }
  return { dates, nextRunOn: cursor !== null && isWithinEnd(cursor, rule.endsOn) ? cursor : null }
}
