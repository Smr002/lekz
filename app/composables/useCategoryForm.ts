import type { CategoryKind } from '#shared/constants/categories'
import { createCategorySchema } from '#shared/schemas/category'

export interface CategoryFormValues {
  name: string
  kind: CategoryKind
}

export function useCategoryForm() {
  const { t } = useI18n()
  const { create, pending, errorMessage } = useCategories()
  const nameError = ref<string | null>(null)

  /** Returns true when the category was created. */
  async function submit(values: CategoryFormValues): Promise<boolean> {
    nameError.value = null
    const parsed = createCategorySchema.safeParse(values)
    if (!parsed.success) {
      nameError.value = t('validation.categoryName')
      return false
    }
    return create(parsed.data)
  }

  return { nameError, pending, errorMessage, submit }
}
