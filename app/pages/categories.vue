<script setup lang="ts">
const { t } = useI18n()
const categories = useCategories()
const form = useCategoryForm()
const formKey = ref(0)

onMounted(categories.load)

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <main class="mx-auto max-w-md space-y-6 p-6">
    <h1 class="text-2xl font-semibold">{{ t('categories.title') }}</h1>
    <p v-if="categories.errorMessage.value" role="alert" class="text-red-600">{{ categories.errorMessage.value }}</p>
    <CategoryList
      :title="t('categories.kinds.expense')"
      :categories="categories.expenseCategories.value"
      :can-manage="categories.canManage.value"
      @rename="(id, name) => categories.rename(id, { name })"
      @remove="categories.remove"
    />
    <CategoryList
      :title="t('categories.kinds.income')"
      :categories="categories.incomeCategories.value"
      :can-manage="categories.canManage.value"
      @rename="(id, name) => categories.rename(id, { name })"
      @remove="categories.remove"
    />
    <section v-if="categories.canManage.value" class="space-y-3">
      <h2 class="text-lg font-medium">{{ t('categories.add') }}</h2>
      <CategoryForm
        :key="formKey"
        :pending="form.pending.value"
        :form-error="form.errorMessage.value"
        :name-error="form.nameError.value"
        @submit="handleSubmit"
      />
    </section>
  </main>
</template>
