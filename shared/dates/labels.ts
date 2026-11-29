/**
 * Date labels. Albanian names come from our own tables because browsers differ in whether they ship
 * Albanian date data (some fall back to English or print "M11"). Other locales use Intl.
 */
const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'] as const
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'kor', 'gus', 'sht', 'tet', 'nën', 'dhj'] as const
/** Indexed like Date#getUTCDay(): Sunday first. */
const SQ_WEEKDAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'] as const

const isAlbanian = (locale: string): boolean => locale.toLowerCase().startsWith('sq')

function parse(isoDate: string): { year: number; month: number; day: number; weekday: number } {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`)
  return { year: date.getUTCFullYear(), month: date.getUTCMonth(), day: date.getUTCDate(), weekday: date.getUTCDay() }
}

const intl = (locale: string, options: Intl.DateTimeFormatOptions, isoDate: string): string =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`))

/** "e diel, 29 nëntor" / "Sunday, November 29" */
export function dayLabel(isoDate: string, locale: string): string {
  if (!isAlbanian(locale)) return intl(locale, { weekday: 'long', day: 'numeric', month: 'long' }, isoDate)
  const { day, month, weekday } = parse(isoDate)
  return `${SQ_WEEKDAYS[weekday]}, ${day} ${SQ_MONTHS[month]}`
}

/** "29 nën" / "29 Nov" */
export function shortDateLabel(isoDate: string, locale: string): string {
  if (!isAlbanian(locale)) return intl(locale, { day: 'numeric', month: 'short' }, isoDate)
  const { day, month } = parse(isoDate)
  return `${day} ${SQ_MONTHS_SHORT[month]}`
}

/** "nëntor 2026" / "November 2026" for a "YYYY-MM" month. */
export function monthLabel(month: string, locale: string): string {
  if (!isAlbanian(locale)) return intl(locale, { month: 'long', year: 'numeric' }, `${month}-01`)
  const { year, month: index } = parse(`${month}-01`)
  return `${SQ_MONTHS[index]} ${year}`
}

/** "nën" / "Nov" for a "YYYY-MM" month, used on chart axes. */
export function monthShortLabel(month: string, locale: string): string {
  if (!isAlbanian(locale)) return intl(locale, { month: 'short' }, `${month}-01`)
  return SQ_MONTHS_SHORT[parse(`${month}-01`).month] ?? ''
}
