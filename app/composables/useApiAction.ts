export type ActionResult<Value> = { ok: true; value: Value } | { ok: false }

/** Runs an API call, tracks pending state and turns failures into a translated message. */
export function useApiAction() {
  const { t } = useI18n()
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function run<Value>(action: () => Promise<Value>): Promise<ActionResult<Value>> {
    pending.value = true
    errorMessage.value = null
    try {
      return { ok: true, value: await action() }
    } catch (error) {
      const code = apiErrorCode(error)
      errorMessage.value = t(code ? `errors.${code}` : 'errors.NETWORK')
      return { ok: false }
    } finally {
      pending.value = false
    }
  }

  return { pending, errorMessage, run }
}
