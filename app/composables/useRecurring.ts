import { can } from '#shared/authorization/can'
import type { CreateRecurringInput } from '#shared/schemas/recurring'
import type { RecurringRuleDto } from '#shared/types/recurring'

export function useRecurring() {
  const { user } = useAuth()
  const { current } = useHouseholds()
  const { syncNow } = useSync()
  const rules = ref<RecurringRuleDto[]>([])
  const { pending, errorMessage, run } = useApiAction()

  const canCreate = computed(() => current.value !== null && can(current.value.role, 'recurring:create'))
  const base = () => `/api/households/${current.value?.id}/recurring`

  function canDelete(rule: RecurringRuleDto): boolean {
    if (!current.value || !user.value) return false
    return can(current.value.role, 'recurring:delete', { isCreator: rule.createdBy === user.value.id, isPrivate: rule.isPrivate })
  }

  async function load(): Promise<void> {
    if (!current.value) return
    const result = await run(() => $fetch<RecurringRuleDto[]>(base()))
    if (result.ok) rules.value = result.value
  }

  /** Generated transactions are created on the server, so a sync brings them to this device. */
  async function create(input: CreateRecurringInput): Promise<boolean> {
    const result = await run(() => $fetch(base(), { method: 'POST', body: input }))
    if (!result.ok) return false
    await load()
    await syncNow()
    return true
  }

  async function remove(ruleId: string): Promise<void> {
    const result = await run(() => $fetch(`${base()}/${ruleId}`, { method: 'DELETE' }))
    if (result.ok) await load()
  }

  const householdId = computed(() => current.value?.id ?? null)

  return { householdId, rules, canCreate, canDelete, pending, errorMessage, load, create, remove }
}
