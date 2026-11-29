import type { Currency } from '#shared/constants/currencies'
import { monthRange } from '#shared/dates/month'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { setBudgetSchema } from '#shared/schemas/budget'

export interface BudgetEditorTarget {
  categoryId: string
  currency: Currency
  amountMinor: number
}

export function useBudgetEditor(month: Ref<string>) {
  const { t } = useI18n()
  const { setBudget, pending, errorMessage } = useBudgets()
  const target = ref<BudgetEditorTarget | null>(null)
  const isOpen = ref(false)
  const amountError = ref<string | null>(null)

  function open(initial: BudgetEditorTarget | null): void {
    target.value = initial
    amountError.value = null
    isOpen.value = true
  }

  const close = (): void => {
    isOpen.value = false
  }

  /** An empty amount is read as 0, which removes the budget from this month on. */
  async function save(values: { categoryId: string; currency: Currency; amount: string }): Promise<void> {
    amountError.value = null
    const amountMinor = values.amount.trim() === '' ? 0 : parseAmountToMinor(values.amount)
    const parsed = setBudgetSchema.safeParse({
      categoryId: values.categoryId,
      currency: values.currency,
      amountMinor,
      validFrom: monthRange(month.value).from,
    })
    if (!parsed.success) {
      amountError.value = t('validation.amount')
      return
    }
    if (await setBudget(parsed.data)) close()
  }

  return { target, isOpen, amountError, pending, errorMessage, open, close, save }
}
