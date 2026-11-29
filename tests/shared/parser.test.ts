import { describe, expect, it } from 'vitest'
import { parseEntry, type ParseContext } from '#shared/parser/parse-entry'
import { parseAmountToken } from '#shared/parser/parse-amount-token'
import { parseDateToken } from '#shared/parser/parse-date-token'
import { DEFAULT_CATEGORIES } from '#shared/constants/defaults'

const categories = DEFAULT_CATEGORIES.map((category, index) => ({ id: `c${index}`, ...category }))
const idOf = (name: string, kind: 'expense' | 'income') => categories.find((c) => c.name === name && c.kind === kind)?.id ?? null
const context = (memory: [string, string][] = []): ParseContext => ({ today: '2026-11-29', categories, memory: new Map(memory) })

describe('parseAmountToken', () => {
  it.each([
    ['300', 30000, null],
    ['12.5', 1250, null],
    ['1,50', 150, null],
    ['1.500', 150000, null],
    ['2k', 200000, null],
    ['5€', 500, 'EUR'],
    ['$12.50', 1250, 'USD'],
    ['300lek', 30000, 'ALL'],
    ['20eur', 2000, 'EUR'],
  ])('reads %s', (token, amountMinor, currency) => {
    expect(parseAmountToken(token)).toEqual({ amountMinor, currency })
  })

  it.each(['kafe', '0', '12/11', '', '€', '1.2.3'])('ignores %j', (token) => {
    expect(parseAmountToken(token)).toBeNull()
  })
})

describe('parseDateToken', () => {
  it('understands sot, dje and pardje', () => {
    expect(parseDateToken('sot', '2026-11-29')).toBe('2026-11-29')
    expect(parseDateToken('dje', '2026-11-29')).toBe('2026-11-28')
    expect(parseDateToken('pardje', '2026-03-01')).toBe('2026-02-27')
  })

  it('reads dd/mm and rolls a future date back a year', () => {
    expect(parseDateToken('12/11', '2026-11-29')).toBe('2026-11-12')
    expect(parseDateToken('15/12', '2026-11-29')).toBe('2025-12-15')
    expect(parseDateToken('1-3-25', '2026-11-29')).toBe('2025-03-01')
  })

  it('rejects impossible dates and non-dates', () => {
    expect(parseDateToken('31/02', '2026-11-29')).toBeNull()
    expect(parseDateToken('kafe', '2026-11-29')).toBeNull()
    expect(parseDateToken('300', '2026-11-29')).toBeNull()
  })
})

describe('parseEntry', () => {
  it('parses the headline example', () => {
    expect(parseEntry('kafe 300', context())).toEqual({
      amountMinor: 30000,
      currency: null,
      type: 'expense',
      categoryId: idOf('Kafe dhe restorante', 'expense'),
      occurredOn: '2026-11-29',
      note: 'kafe',
    })
  })

  it('finds the category through built-in keywords', () => {
    expect(parseEntry('market 1200', context()).categoryId).toBe(idOf('Ushqim', 'expense'))
    expect(parseEntry('benzine 5000', context()).categoryId).toBe(idOf('Transport', 'expense'))
  })

  it('matches accent-insensitively against category names', () => {
    expect(parseEntry('shendet 800', context()).categoryId).toBe(idOf('Shëndet', 'expense'))
  })

  it('reads currency and date words anywhere in the text', () => {
    const entry = parseEntry('12.5 eur dje taksi', context())
    expect(entry).toMatchObject({ amountMinor: 1250, currency: 'EUR', occurredOn: '2026-11-28', note: 'taksi' })
  })

  it('treats a leading + as income and restricts matching to income categories', () => {
    const entry = parseEntry('+rroga 80000', context())
    expect(entry).toMatchObject({ type: 'income', categoryId: idOf('Rroga', 'income'), amountMinor: 8000000 })
  })

  it('takes the type from the matched category', () => {
    expect(parseEntry('freelance 20000', context())).toMatchObject({ type: 'income' })
  })

  it('prefers what the user picked before over keywords', () => {
    const memory: [string, string][] = [['pica', idOf('Argëtim', 'expense') as string]]
    expect(parseEntry('pica 900', context(memory)).categoryId).toBe(idOf('Argëtim', 'expense'))
  })

  it('leaves the category empty and keeps the note when nothing matches', () => {
    expect(parseEntry('diçka e çuditshme 50', context())).toMatchObject({ categoryId: null, note: 'diçka e çuditshme', amountMinor: 5000 })
  })

  it('returns no amount when the text has none', () => {
    expect(parseEntry('kafe', context()).amountMinor).toBeNull()
    expect(parseEntry('   ', context())).toMatchObject({ amountMinor: null, note: null })
  })

  it('uses the last number as the amount', () => {
    expect(parseEntry('2 kafe 300', context())).toMatchObject({ amountMinor: 30000, note: '2 kafe' })
  })
})
