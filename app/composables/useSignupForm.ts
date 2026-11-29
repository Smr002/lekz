import { ROUTES } from '#shared/constants/routes'
import { PASSWORD_MIN_LENGTH } from '#shared/constants/limits'
import { signUpSchema } from '#shared/schemas/auth'

export type SignupField = 'name' | 'email' | 'password'

export function useSignupForm() {
  const { t } = useI18n()
  const route = useRoute()
  const { signUp } = useAuth()
  const pending = ref(false)
  const formError = ref<string | null>(null)
  const fieldErrors = ref<Partial<Record<SignupField, string>>>({})

  function messageForField(field: SignupField): string {
    return t(`validation.${field}`, { min: PASSWORD_MIN_LENGTH })
  }

  async function submit(values: { name: string; email: string; password: string }): Promise<void> {
    formError.value = null
    fieldErrors.value = {}
    const parsed = signUpSchema.safeParse(values)
    if (!parsed.success) {
      for (const field of invalidFields<SignupField>(parsed.error)) fieldErrors.value[field] = messageForField(field)
      return
    }
    pending.value = true
    const result = await signUp(parsed.data)
    pending.value = false
    if (result.ok) await navigateTo(safeRedirectPath(route.query.redirect, ROUTES.home))
    else formError.value = result.message
  }

  return { pending, formError, fieldErrors, submit }
}
