import { can } from '#shared/authorization/can'
import type { CreateCategoryInput, UpdateCategoryInput } from '#shared/schemas/category'
import type { CategoryDto } from '#shared/types/category'

export function useCategories() {
  const { current, ensureLoaded } = useHouseholds()
  const store = useCategoryStore()
  const { categories } = storeToRefs(store)
  const { pending, errorMessage, run } = useApiAction()

  const canManage = computed(() => current.value !== null && can(current.value.role, 'category:manage'))
  const expenseCategories = computed(() => categories.value.filter((category) => category.kind === 'expense'))
  const incomeCategories = computed(() => categories.value.filter((category) => category.kind === 'income'))

  function endpoint(categoryId?: string): string {
    const base = `/api/households/${current.value?.id}/categories`
    return categoryId ? `${base}/${categoryId}` : base
  }

  async function load(): Promise<void> {
    await ensureLoaded()
    if (!current.value) return
    const result = await run(() => $fetch<CategoryDto[]>(endpoint()))
    if (result.ok) store.setCategories(result.value)
  }

  async function create(input: CreateCategoryInput): Promise<boolean> {
    const result = await run(() => $fetch<CategoryDto>(endpoint(), { method: 'POST', body: input }))
    if (result.ok) store.upsert(result.value)
    return result.ok
  }

  async function rename(categoryId: string, input: UpdateCategoryInput): Promise<boolean> {
    const result = await run(() => $fetch<CategoryDto>(endpoint(categoryId), { method: 'PATCH', body: input }))
    if (result.ok) store.upsert(result.value)
    return result.ok
  }

  async function remove(categoryId: string): Promise<boolean> {
    const result = await run(() => $fetch(endpoint(categoryId), { method: 'DELETE' }))
    if (result.ok) store.remove(categoryId)
    return result.ok
  }

  return { expenseCategories, incomeCategories, pending, errorMessage, canManage, load, create, rename, remove }
}
