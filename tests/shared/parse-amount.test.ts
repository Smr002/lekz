import { describe, expect, it } from 'vitest'
import { minorToInputText } from '#shared/money/format-amount'
import { parseAmountToMinor } from '#shared/money/parse-amount'

describe('parseAmountToMinor', () => {
  it.each([
    ['1500', 150000],
    ['1500.5', 150050],
    ['1500,50', 150050],
    ['0,05', 5],
    ['  12  ', 1200],
    ['-20', -2000],
    ['0', 0],
  ])('parses %s', (input, expected) => {
    expect(parseAmountToMinor(input)).toBe(expected)
  })

  it.each(['', 'abc', '1.500,50', '12.345', '1,5,0', '--5', '12 EUR', '.5'])('rejects %j', (input) => {
    expect(parseAmountToMinor(input)).toBeNull()
  })

  it('rejects amounts beyond the safe integer range', () => {
    expect(parseAmountToMinor('99999999999999999999')).toBeNull()
  })

  it('round-trips through the editable text', () => {
    expect(parseAmountToMinor(minorToInputText(150050))).toBe(150050)
    expect(parseAmountToMinor(minorToInputText(-5))).toBe(-5)
  })
})
