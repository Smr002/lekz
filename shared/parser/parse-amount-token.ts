import { CURRENCY_SYMBOLS, CURRENCY_WORDS } from '../constants/keywords'
import type { Currency } from '../constants/currencies'
import { parseAmountToMinor } from '../money/parse-amount'
import { normalizeWord } from './normalize'

export interface AmountToken {
  amountMinor: number
  currency: Currency | null
}

const THOUSAND = 1000
const THOUSANDS_GROUPED = /^\d{1,3}([.,]\d{3})+$/
const SHORTHAND_THOUSANDS = /^(\d+(?:[.,]\d{1,2})?)k$/i
const AMOUNT_WITH_WORD = /^(.*?\d)([\p{L}]+)$/u

function stripSymbols(token: string): { text: string; currency: Currency | null } {
  let currency: Currency | null = null
  const text = [...token]
    .filter((character) => {
      const symbolCurrency = CURRENCY_SYMBOLS[character]
      if (symbolCurrency) currency = symbolCurrency
      return !symbolCurrency
    })
    .join('')
  return { text, currency }
}

/** Reads tokens like 300, 1.500, 2k, 5€, $12.50, 300lek or +5000 (sign is handled by the caller). */
export function parseAmountToken(rawToken: string): AmountToken | null {
  const { text: withoutSymbols, currency: symbolCurrency } = stripSymbols(rawToken.replace(/^\+/, ''))
  let text = withoutSymbols
  let currency = symbolCurrency

  const withWord = AMOUNT_WITH_WORD.exec(text)
  const attachedWord = withWord ? CURRENCY_WORDS[normalizeWord(withWord[2] ?? '')] : undefined
  if (withWord && attachedWord) {
    text = withWord[1] ?? ''
    currency = attachedWord
  }

  const shorthand = SHORTHAND_THOUSANDS.exec(text)
  if (shorthand) {
    const base = parseAmountToMinor(shorthand[1] ?? '')
    return base === null ? null : { amountMinor: base * THOUSAND, currency }
  }
  if (THOUSANDS_GROUPED.test(text)) text = text.replace(/[.,]/g, '')

  const amountMinor = parseAmountToMinor(text)
  if (amountMinor === null || amountMinor <= 0 || text === '') return null
  return { amountMinor, currency }
}

