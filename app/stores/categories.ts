import { defineStore } from 'pinia'
import type { CategoryDto } from '#shared/types/category'

export const useCategoryStore = defineStore('categories', () => {
  const categories = ref<CategoryDto[]>([])

  function setCategories(next: CategoryDto[]): void {
    categories.value = next
  }

  function upsert(category: CategoryDto): void {
    const index = categories.value.findIndex((existing) => existing.id === category.id)
    if (index === -1) categories.value.push(category)
    else categories.value[index] = category
  }

  function remove(categoryId: string): void {
    categories.value = categories.value.filter((category) => category.id !== categoryId)
  }

  function reset(): void {
    categories.value = []
  }

  return { categories, setCategories, upsert, remove, reset }
})
