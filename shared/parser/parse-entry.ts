import type { CategoryKind } from '../constants/categories'
import type { Currency } from '../constants/currencies'
import { CURRENCY_WORDS } from '../constants/keywords'
import { matchCategory, type MatchableCategory } from './match-category'
import { normalizeWord } from './normalize'
import { parseAmountToken } from './parse-amount-token'
import { parseDateToken } from './parse-date-token'

export interface ParseContext {
  today: string
  categories: MatchableCategory[]
  /** Normalized word -> category id the user picked last time. */
  memory: ReadonlyMap<string, string>
}

export interface ParsedEntry {
  amountMinor: number | null
  currency: Currency | null
  type: CategoryKind
  categoryId: string | null
  occurredOn: string
  note: string | null
}

function isCurrencyWord(token: string): Currency | null {
  return CURRENCY_WORDS[normalizeWord(token)] ?? null
}

/** Turns free text such as "kafe 300", "+rroga 80000" or "market 12.5 eur dje" into a draft entry. */
export function parseEntry(text: string, context: ParseContext): ParsedEntry {
  const tokens = text.trim().split(/\s+/).filter(Boolean)
  let amount: { index: number; amountMinor: number; currency: Currency | null } | null = null
  let currency: Currency | null = null
  let occurredOn = context.today
  const consumed = new Set<number>()

  tokens.forEach((token, index) => {
    const date = parseDateToken(token, context.today)
    if (date) {
      occurredOn = date
      consumed.add(index)
      return
    }
    const word = isCurrencyWord(token)
    if (word) {
      currency = word
      consumed.add(index)
      return
    }
    const parsedAmount = parseAmountToken(token)
    if (parsedAmount) amount = { index, ...parsedAmount }
  })

  const found = amount as { index: number; amountMinor: number; currency: Currency | null } | null
  if (found) {
    consumed.add(found.index)
    currency = found.currency ?? currency
  }

  const isIncomeSign = tokens.some((token) => token.startsWith('+'))
  const words = tokens.filter((_, index) => !consumed.has(index)).map((token) => token.replace(/^\+/, '')).filter(Boolean)
  const wanted = context.categories.filter((category) => !isIncomeSign || category.kind === 'income')
  const category = matchCategory(words, wanted.length > 0 ? wanted : context.categories, context.memory)

  return {
    amountMinor: found?.amountMinor ?? null,
    currency,
    type: isIncomeSign ? 'income' : (category?.kind ?? 'expense'),
    categoryId: category?.id ?? null,
    occurredOn,
    note: words.length > 0 ? words.join(' ') : null,
  }
}
