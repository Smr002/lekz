import { monthOf, localIsoDate, monthRange, shiftMonth } from '#shared/dates/month'
import { groupByDate, summarizeByCurrency } from '#shared/reports/summary'
import type { LocalTransaction } from '~/db/lekz-db'
import { transactionRepository } from '~/db/repositories/transactions.repository'

export function useMonthTransactions() {
  const { currentId } = storeToRefs(useHouseholdStore())
  const { walletById } = useReferenceData()
  const month = useState('selected-month', () => monthOf(localIsoDate(new Date())))

  const { data: rows } = useLiveQuery(
    () => [currentId.value, month.value] as const,
    ([householdId, selectedMonth]) => {
      if (!householdId) return Promise.resolve([] as LocalTransaction[])
      const { from, to } = monthRange(selectedMonth)
      return transactionRepository.listByRange(householdId, from, to)
    },
    [] as LocalTransaction[],
  )

  const days = computed(() => groupByDate(rows.value))
  const totals = computed(() => summarizeByCurrency(rows.value, (walletId) => walletById.value.get(walletId)?.currency))

  const previous = () => (month.value = shiftMonth(month.value, -1))
  const next = () => (month.value = shiftMonth(month.value, 1))

  return { month, rows, days, totals, previous, next }
}
