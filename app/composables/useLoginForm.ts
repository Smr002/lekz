import { ROUTES } from '#shared/constants/routes'
import { signInSchema } from '#shared/schemas/auth'

export type LoginField = 'email' | 'password'

export function useLoginForm() {
  const { t } = useI18n()
  const route = useRoute()
  const { signIn } = useAuth()
  const pending = ref(false)
  const formError = ref<string | null>(null)
  const fieldErrors = ref<Partial<Record<LoginField, string>>>({})

  async function submit(values: { email: string; password: string }): Promise<void> {
    formError.value = null
    fieldErrors.value = {}
    const parsed = signInSchema.safeParse(values)
    if (!parsed.success) {
      for (const field of invalidFields<LoginField>(parsed.error)) fieldErrors.value[field] = t(`validation.${field}`)
      return
    }
    pending.value = true
    const result = await signIn(parsed.data)
    pending.value = false
    if (result.ok) await navigateTo(safeRedirectPath(route.query.redirect, ROUTES.home))
    else formError.value = result.message
  }

  return { pending, formError, fieldErrors, submit }
}
