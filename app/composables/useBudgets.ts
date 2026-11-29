import { can } from '#shared/authorization/can'
import type { SetBudgetInput } from '#shared/schemas/budget'
import type { BudgetDto } from '#shared/types/budget'
import { budgetRepository } from '~/db/repositories/reference.repository'
import type { LocalBudget } from '~/db/lekz-db'

export function useBudgets() {
  const { current, currentId } = storeToRefs(useHouseholdStore())
  const { syncNow } = useSync()
  const { pending, errorMessage, run } = useApiAction()

  const { data: stored } = useLiveQuery(
    () => currentId.value,
    (id) => (id ? budgetRepository.listByHousehold(id) : Promise.resolve([])),
    [] as LocalBudget[],
  )
  const budgets = computed<BudgetDto[]>(() => stored.value.filter((budget) => !budget.deleted))
  const canManage = computed(() => current.value !== null && can(current.value.role, 'budget:manage'))

  async function setBudget(input: SetBudgetInput): Promise<boolean> {
    const result = await run(() => $fetch(`/api/households/${currentId.value}/budgets`, { method: 'PUT', body: input }))
    if (result.ok) await syncNow()
    return result.ok
  }

  return { budgets, canManage, pending, errorMessage, setBudget }
}
