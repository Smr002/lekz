import { monthOf, localIsoDate, monthRange, shiftMonth } from '#shared/dates/month'
import { budgetProgress } from '#shared/reports/budgets'
import { categoryBreakdown } from '#shared/reports/breakdown'
import { convertedTotals } from '#shared/reports/converted'
import { incomeUsage } from '#shared/reports/income-usage'
import { summarizeByCurrency } from '#shared/reports/summary'
import { monthlyTrend } from '#shared/reports/trend'
import type { LocalTransaction } from '~/db/lekz-db'
import { transactionRepository } from '~/db/repositories/transactions.repository'

const TREND_MONTHS = 6

export function useReports() {
  const { currentId } = storeToRefs(useHouseholdStore())
  const { walletById } = useReferenceData()
  const { budgets } = useBudgets()
  const { rates } = useRates()
  const { current } = storeToRefs(useHouseholdStore())
  const { user } = useAuth()
  const { income } = useIncome()
  const month = useState('selected-month', () => monthOf(localIsoDate(new Date())))

  const { data: rows } = useLiveQuery(
    () => [currentId.value, month.value] as const,
    ([householdId, selected]) => {
      if (!householdId) return Promise.resolve([] as LocalTransaction[])
      return transactionRepository.listByRange(householdId, monthRange(shiftMonth(selected, 1 - TREND_MONTHS)).from, monthRange(selected).to)
    },
    [] as LocalTransaction[],
  )

  const currencyOf = (walletId: string) => walletById.value.get(walletId)?.currency
  const inMonth = computed(() => rows.value.filter((row) => monthOf(row.occurredOn) === month.value))

  const totals = computed(() => summarizeByCurrency(inMonth.value, currencyOf))
  /** Shown only when the month mixes currencies or differs from the household's base currency. */
  const converted = computed(() => {
    const base = current.value?.baseCurrency
    const needsConversion = totals.value.length > 1 || (totals.value[0] !== undefined && totals.value[0].currency !== base)
    return base && needsConversion ? convertedTotals(inMonth.value, currencyOf, base, rates.value) : null
  })
  /** Personal income against the person's own expenses; family spending would make the share meaningless. */
  const usage = computed(() => {
    const { amountMinor, currency } = income.value
    if (amountMinor === null || currency === null || !user.value) return null
    const own = inMonth.value.filter((row) => row.createdBy === user.value?.id)
    return incomeUsage(own, currencyOf, amountMinor, currency, rates.value)
  })
  const expenseBreakdown = computed(() => categoryBreakdown(inMonth.value, 'expense', currencyOf))
  const trendFor = (currency: Parameters<typeof monthlyTrend>[1]) =>
    monthlyTrend(rows.value, currency, currencyOf, month.value, TREND_MONTHS)

  /** Budgets track what everyone can see: shared wallets only, and no private transactions. */
  const progress = computed(() => {
    const spends = inMonth.value
      .filter((row) => row.type === 'expense' && !row.isPrivate && walletById.value.get(row.walletId)?.isShared)
      .flatMap((row) => {
        const currency = currencyOf(row.walletId)
        return currency ? [{ categoryId: row.categoryId, currency, amountMinor: row.amountMinor }] : []
      })
    return budgetProgress(budgets.value, spends, month.value)
  })

  const previous = () => (month.value = shiftMonth(month.value, -1))
  const next = () => (month.value = shiftMonth(month.value, 1))

  return { month, totals, converted, usage, expenseBreakdown, progress, trendFor, previous, next }
}
