import { ROUTES } from '#shared/constants/routes'
import { PASSWORD_MIN_LENGTH } from '#shared/constants/limits'
import type { Currency } from '#shared/constants/currencies'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { signUpSchema } from '#shared/schemas/auth'

export type SignupField = 'name' | 'email' | 'password' | 'income'

export interface SignupValues {
  name: string
  email: string
  password: string
  income: string
  incomeCurrency: Currency
}

export function useSignupForm() {
  const { t } = useI18n()
  const route = useRoute()
  const { signUp } = useAuth()
  const incomeState = useIncome()
  const pending = ref(false)
  const formError = ref<string | null>(null)
  const fieldErrors = ref<Partial<Record<SignupField, string>>>({})

  function messageForField(field: SignupField): string {
    return t(`validation.${field}`, { min: PASSWORD_MIN_LENGTH })
  }

  async function submit(values: SignupValues): Promise<void> {
    formError.value = null
    fieldErrors.value = {}
    const parsed = signUpSchema.safeParse(values)
    if (!parsed.success) {
      for (const field of invalidFields<SignupField>(parsed.error)) fieldErrors.value[field] = messageForField(field)
      return
    }
    if (values.income.trim() !== '' && parseAmountToMinor(values.income) === null) {
      fieldErrors.value.income = t('validation.amount')
      return
    }
    pending.value = true
    const result = await signUp(parsed.data)
    // The income is optional: if saving it fails the account still exists and it can be set in Settings.
    if (result.ok && values.income.trim() !== '') await incomeState.save(values.income, values.incomeCurrency)
    pending.value = false
    if (result.ok) await navigateTo(safeRedirectPath(route.query.redirect, ROUTES.home))
    else formError.value = result.message
  }

  return { pending, formError, fieldErrors, submit }
}
