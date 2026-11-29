import { describe, expect, it } from 'vitest'
import { dueOccurrences, nextOccurrence } from '#shared/recurring/schedule'

describe('nextOccurrence', () => {
  it('adds seven days for weekly rules', () => {
    expect(nextOccurrence('2026-12-28', 'weekly', '2026-12-28')).toBe('2027-01-04')
  })

  it('keeps the anchor day for monthly rules, clamping short months without drifting', () => {
    expect(nextOccurrence('2026-01-31', 'monthly', '2026-01-31')).toBe('2026-02-28')
    expect(nextOccurrence('2026-02-28', 'monthly', '2026-01-31')).toBe('2026-03-31')
    expect(nextOccurrence('2028-01-31', 'monthly', '2028-01-31')).toBe('2028-02-29')
    expect(nextOccurrence('2026-12-15', 'monthly', '2026-12-15')).toBe('2027-01-15')
  })

  it('repeats yearly rules, clamping Feb 29 on non-leap years', () => {
    expect(nextOccurrence('2028-02-29', 'yearly', '2028-02-29')).toBe('2029-02-28')
    expect(nextOccurrence('2029-02-28', 'yearly', '2028-02-29')).toBe('2030-02-28')
    expect(nextOccurrence('2026-05-10', 'yearly', '2026-05-10')).toBe('2027-05-10')
  })
})

describe('dueOccurrences', () => {
  const monthly = { frequency: 'monthly' as const, startsOn: '2026-01-31', nextRunOn: '2026-01-31', endsOn: null }

  it('catches up on every missed date and returns the next one', () => {
    expect(dueOccurrences(monthly, '2026-04-15', 100)).toEqual({
      dates: ['2026-01-31', '2026-02-28', '2026-03-31'],
      nextRunOn: '2026-04-30',
    })
  })

  it('generates today and nothing for the future', () => {
    expect(dueOccurrences({ ...monthly, nextRunOn: '2026-05-31' }, '2026-05-31', 100).dates).toEqual(['2026-05-31'])
    expect(dueOccurrences({ ...monthly, nextRunOn: '2026-06-30' }, '2026-05-31', 100)).toEqual({ dates: [], nextRunOn: '2026-06-30' })
  })

  it('finishes a rule after its end date', () => {
    const rule = { ...monthly, startsOn: '2026-01-10', nextRunOn: '2026-01-10', endsOn: '2026-03-10' }
    expect(dueOccurrences(rule, '2026-12-31', 100)).toEqual({ dates: ['2026-01-10', '2026-02-10', '2026-03-10'], nextRunOn: null })
  })

  it('does nothing for a finished rule and honors the catch-up limit', () => {
    expect(dueOccurrences({ ...monthly, nextRunOn: null }, '2030-01-01', 100)).toEqual({ dates: [], nextRunOn: null })
    const limited = dueOccurrences({ frequency: 'weekly', startsOn: '2020-01-01', nextRunOn: '2020-01-01', endsOn: null }, '2026-01-01', 5)
    expect(limited.dates).toHaveLength(5)
    expect(limited.nextRunOn).toBe('2020-02-05')
  })
})
