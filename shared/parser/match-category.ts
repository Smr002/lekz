import { CATEGORY_KEYWORDS } from '../constants/keywords'
import type { CategoryKind } from '../constants/categories'
import { normalizeWord } from './normalize'

export interface MatchableCategory {
  id: string
  name: string
  kind: CategoryKind
}

const MIN_PREFIX_LENGTH = 3

function nameWords(category: MatchableCategory): string[] {
  return category.name.split(/\s+/).map(normalizeWord).filter(Boolean)
}

function wordsMatch(token: string, word: string): boolean {
  if (token === word) return true
  return token.length >= MIN_PREFIX_LENGTH && (word.startsWith(token) || token.startsWith(word)) && word.length >= MIN_PREFIX_LENGTH
}

function byName(token: string, categories: MatchableCategory[]): MatchableCategory | undefined {
  return categories.find((category) => nameWords(category).some((word) => wordsMatch(token, word)))
}

function byKeyword(token: string, categories: MatchableCategory[]): MatchableCategory | undefined {
  const defaultName = Object.keys(CATEGORY_KEYWORDS).find((name) => CATEGORY_KEYWORDS[name]?.includes(token))
  if (!defaultName) return undefined
  return categories.find((category) => normalizeWord(category.name.replace(/\s+/g, '')) === normalizeWord(defaultName.replace(/\s+/g, '')))
}

/** Memory first (what the user chose before), then category names, then built-in Albanian keywords. */
export function matchCategory(
  tokens: string[],
  categories: MatchableCategory[],
  memory: ReadonlyMap<string, string>,
): MatchableCategory | null {
  const normalized = tokens.map(normalizeWord).filter(Boolean)
  const remembered = normalized.map((token) => memory.get(token)).find(Boolean)
  const fromMemory = categories.find((category) => category.id === remembered)
  if (fromMemory) return fromMemory
  for (const finder of [byName, byKeyword]) {
    for (const token of normalized) {
      const found = finder(token, categories)
      if (found) return found
    }
  }
  return null
}
