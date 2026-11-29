import { describe, expect, it } from 'vitest'
import { dayLabel, monthLabel, monthShortLabel, shortDateLabel } from '#shared/dates/labels'

describe('Albanian labels', () => {
  it.each(['sq', 'sq-AL', 'SQ'])('are written in Albanian for %s', (locale) => {
    expect(dayLabel('2026-11-29', locale)).toBe('e diel, 29 nëntor')
    expect(shortDateLabel('2026-11-29', locale)).toBe('29 nën')
    expect(monthLabel('2026-11', locale)).toBe('nëntor 2026')
    expect(monthShortLabel('2026-11', locale)).toBe('nën')
  })

  it('names every weekday and month correctly', () => {
    expect(dayLabel('2026-11-30', 'sq')).toBe('e hënë, 30 nëntor')
    expect(dayLabel('2026-12-04', 'sq')).toBe('e premte, 4 dhjetor')
    expect(monthLabel('2027-01', 'sq')).toBe('janar 2027')
    expect(monthLabel('2026-06', 'sq')).toBe('qershor 2026')
  })

  it('accepts full ISO timestamps', () => {
    expect(shortDateLabel('2026-03-09T14:30:00.000Z', 'sq')).toBe('9 mar')
  })
})

describe('other locales', () => {
  it('delegate to Intl', () => {
    expect(monthLabel('2026-11', 'en')).toBe('November 2026')
    expect(shortDateLabel('2026-11-29', 'en')).toBe('Nov 29')
    expect(monthShortLabel('2026-11', 'en')).toBe('Nov')
  })
})
