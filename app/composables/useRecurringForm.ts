import type { CategoryKind } from '#shared/constants/categories'
import type { RecurrenceFrequency } from '#shared/constants/recurring'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { createRecurringSchema } from '#shared/schemas/recurring'

export type RecurringField = 'amount' | 'startsOn' | 'endsOn'

export interface RecurringFormValues {
  amount: string
  type: CategoryKind
  categoryId: string
  walletId: string
  note: string
  frequency: RecurrenceFrequency
  startsOn: string
  endsOn: string
  isPrivate: boolean
}

export function useRecurringForm() {
  const { t } = useI18n()
  const { create, pending, errorMessage } = useRecurring()
  const fieldErrors = ref<Partial<Record<RecurringField, string>>>({})

  /** Returns true when the rule was created. */
  async function submit(values: RecurringFormValues): Promise<boolean> {
    fieldErrors.value = {}
    const parsed = createRecurringSchema.safeParse({
      walletId: values.walletId,
      categoryId: values.categoryId === '' ? null : values.categoryId,
      type: values.type,
      amountMinor: parseAmountToMinor(values.amount),
      note: values.note.trim() === '' ? null : values.note,
      isPrivate: values.isPrivate,
      frequency: values.frequency,
      startsOn: values.startsOn,
      endsOn: values.endsOn === '' ? null : values.endsOn,
    })
    if (!parsed.success) {
      for (const field of invalidFields<string>(parsed.error)) {
        if (field === 'amountMinor') fieldErrors.value.amount = t('validation.amount')
        else if (field === 'startsOn' || field === 'endsOn') fieldErrors.value[field] = t('validation.invalidField')
      }
      return false
    }
    return create(parsed.data)
  }

  return { fieldErrors, pending, errorMessage, submit }
}
