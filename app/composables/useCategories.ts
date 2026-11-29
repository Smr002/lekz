import { can } from '#shared/authorization/can'
import type { CreateCategoryInput, UpdateCategoryInput } from '#shared/schemas/category'

export function useCategories() {
  const { current } = useHouseholds()
  const { categories } = useReferenceData()
  const { syncNow } = useSync()
  const { pending, errorMessage, run } = useApiAction()

  const canManage = computed(() => current.value !== null && can(current.value.role, 'category:manage'))
  const expenseCategories = computed(() => categories.value.filter((category) => category.kind === 'expense'))
  const incomeCategories = computed(() => categories.value.filter((category) => category.kind === 'income'))

  function endpoint(categoryId?: string): string {
    const base = `/api/households/${current.value?.id}/categories`
    return categoryId ? `${base}/${categoryId}` : base
  }

  async function send(action: () => Promise<unknown>): Promise<boolean> {
    const result = await run(action)
    if (result.ok) await syncNow()
    return result.ok
  }

  const create = (input: CreateCategoryInput) => send(() => $fetch(endpoint(), { method: 'POST', body: input }))
  const rename = (categoryId: string, input: UpdateCategoryInput) =>
    send(() => $fetch(endpoint(categoryId), { method: 'PATCH', body: input }))
  const remove = (categoryId: string) => send(() => $fetch(endpoint(categoryId), { method: 'DELETE' }))

  return { expenseCategories, incomeCategories, pending, errorMessage, canManage, create, rename, remove }
}
