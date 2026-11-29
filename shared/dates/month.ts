const MONTH_PATTERN = /^(\d{4})-(\d{2})$/
const MONTHS_PER_YEAR = 12

export function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7)
}

export function monthRange(month: string): { from: string; to: string } {
  const match = MONTH_PATTERN.exec(month)
  if (!match) throw new Error(`Invalid month: ${month}`)
  const year = Number(match[1])
  const monthNumber = Number(match[2])
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  return { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, '0')}` }
}

export function shiftMonth(month: string, delta: number): string {
  const match = MONTH_PATTERN.exec(month)
  if (!match) throw new Error(`Invalid month: ${month}`)
  const index = Number(match[1]) * MONTHS_PER_YEAR + (Number(match[2]) - 1) + delta
  const year = Math.floor(index / MONTHS_PER_YEAR)
  return `${year}-${String((index % MONTHS_PER_YEAR) + 1).padStart(2, '0')}`
}

/** The calendar date in a given time zone, e.g. what day it already is in Tirana. */
export function isoDateInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
