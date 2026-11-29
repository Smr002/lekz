/**
 * Albanian words that point at a default category. Keys are normalized default category names
 * (accents stripped, lowercase); values are normalized keywords.
 */
export const CATEGORY_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  ushqim: ['market', 'ushqim', 'buke', 'mish', 'fruta', 'perime', 'super', 'qumesht', 'vezet'],
  'kafe dhe restorante': ['kafe', 'kafene', 'restorant', 'piceri', 'byrek', 'dreke', 'darke', 'bar', 'pica'],
  transport: ['benzine', 'nafte', 'taksi', 'autobus', 'parking', 'transport', 'furgon'],
  fatura: ['fature', 'faturat', 'rryme', 'uje', 'internet', 'telefon', 'gaz', 'kabell'],
  qira: ['qira', 'qiraja'],
  shendet: ['barnatore', 'mjek', 'ilace', 'shendet', 'spital', 'dentist'],
  arsim: ['shkolle', 'kurs', 'liber', 'arsim', 'kopsht', 'universitet'],
  veshje: ['veshje', 'kepuce', 'rroba', 'xhaket', 'pantallona'],
  argetim: ['kinema', 'argetim', 'loje', 'netflix', 'muzik', 'koncert'],
  shtepi: ['shtepi', 'mobilje', 'riparim', 'pajisje'],
  dhurata: ['dhurate', 'dhurata', 'dhurove'],
  rroga: ['rroga', 'rroge', 'paga', 'page'],
  'pune shtese': ['freelance', 'bonus', 'honorar'],
}

export const TODAY_WORDS = ['sot'] as const
export const YESTERDAY_WORDS = ['dje'] as const
export const DAY_BEFORE_YESTERDAY_WORDS = ['pardje'] as const

export const CURRENCY_WORDS: Readonly<Record<string, 'ALL' | 'EUR' | 'USD'>> = {
  lek: 'ALL',
  leke: 'ALL',
  all: 'ALL',
  eur: 'EUR',
  euro: 'EUR',
  usd: 'USD',
  dollar: 'USD',
  dollare: 'USD',
}

export const CURRENCY_SYMBOLS: Readonly<Record<string, 'EUR' | 'USD'>> = { '€': 'EUR', $: 'USD' }
