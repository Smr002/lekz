import { can } from '#shared/authorization/can'
import type { Currency } from '#shared/constants/currencies'
import type { RateEntry } from '#shared/money/convert'
import { parseRateToMicro } from '#shared/money/parse-rate'
import { setRateSchema } from '#shared/schemas/rate'
import { rateRepository } from '~/db/repositories/reference.repository'
import type { LocalRate } from '~/db/lekz-db'

export function useRates() {
  const { t } = useI18n()
  const { current, currentId } = storeToRefs(useHouseholdStore())
  const { syncNow } = useSync()
  const { pending, errorMessage, run } = useApiAction()
  const rateError = ref<string | null>(null)

  const { data: stored } = useLiveQuery(
    () => currentId.value,
    (id) => (id ? rateRepository.listByHousehold(id) : Promise.resolve([])),
    [] as LocalRate[],
  )
  const rates = computed<RateEntry[]>(() => stored.value.filter((rate) => !rate.deleted))
  const history = computed(() => [...rates.value].sort((a, b) => b.rateDate.localeCompare(a.rateDate)))
  const canManage = computed(() => current.value !== null && can(current.value.role, 'rates:manage'))

  async function setRate(values: { currency: Currency; rate: string; rateDate: string }): Promise<boolean> {
    rateError.value = null
    const parsed = setRateSchema.safeParse({ currency: values.currency, rateDate: values.rateDate, rateMicro: parseRateToMicro(values.rate) })
    if (!parsed.success) {
      rateError.value = t('validation.rate')
      return false
    }
    const result = await run(() => $fetch(`/api/households/${currentId.value}/rates`, { method: 'PUT', body: parsed.data }))
    if (result.ok) await syncNow()
    return result.ok
  }

  return { rates, history, canManage, pending, errorMessage, rateError, setRate }
}
