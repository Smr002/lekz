import { CURRENCIES, type Currency } from '#shared/constants/currencies'
import { minorToInputText } from '#shared/money/format-amount'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { setIncomeSchema } from '#shared/schemas/profile'
import type { IncomeDto } from '#shared/types/profile'
import { settingRepository } from '~/db/repositories/reference.repository'

const INCOME_SETTING_KEY = 'income'
const EMPTY_INCOME: IncomeDto = { amountMinor: null, currency: null }

function parseCached(raw: string | null): IncomeDto {
  if (raw === null) return EMPTY_INCOME
  const parsed = setIncomeSchema.safeParse(JSON.parse(raw))
  return parsed.success ? parsed.data : EMPTY_INCOME
}

/** The signed-in person's optional monthly income. Cached locally so reports work offline. */
export function useIncome() {
  const { t } = useI18n()
  const income = useState<IncomeDto>('income', () => EMPTY_INCOME)
  const amountError = ref<string | null>(null)
  const { pending, errorMessage, run } = useApiAction()

  async function load(): Promise<void> {
    income.value = parseCached(await settingRepository.get(INCOME_SETTING_KEY))
    const result = await run(() => $fetch<IncomeDto>('/api/me/income'))
    if (!result.ok) return
    income.value = result.value
    await settingRepository.set(INCOME_SETTING_KEY, JSON.stringify(result.value))
  }

  /** An empty amount clears the income. Returns true when it was saved. */
  async function save(amountText: string, currency: Currency): Promise<boolean> {
    amountError.value = null
    const typed = amountText.trim()
    const amountMinor = typed === '' ? null : parseAmountToMinor(typed)
    const parsed = setIncomeSchema.safeParse({ amountMinor, currency: amountMinor === null ? null : currency })
    if (!parsed.success) {
      amountError.value = t('validation.amount')
      return false
    }
    const result = await run(() => $fetch<IncomeDto>('/api/me/income', { method: 'PUT', body: parsed.data }))
    if (!result.ok) return false
    income.value = result.value
    await settingRepository.set(INCOME_SETTING_KEY, JSON.stringify(result.value))
    return true
  }

  const amountText = computed(() => (income.value.amountMinor === null ? '' : minorToInputText(income.value.amountMinor)))

  return { income, amountText, defaultCurrency: CURRENCIES[0], amountError, pending, errorMessage, load, save }
}
