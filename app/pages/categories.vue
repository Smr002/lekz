<script setup lang="ts">
const { t } = useI18n()
const categories = useCategories()
const form = useCategoryForm()
const formKey = ref(0)

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <IosPage :title="t('categories.title')">
    <p v-if="categories.errorMessage.value" role="alert" class="text-danger">{{ categories.errorMessage.value }}</p>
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
      <h2 class="px-1 text-[13px] uppercase tracking-wide text-secondary">{{ t('categories.add') }}</h2>
      <CategoryForm
        :key="formKey"
        :pending="form.pending.value"
        :form-error="form.errorMessage.value"
        :name-error="form.nameError.value"
        @submit="handleSubmit"
      />
    </section>
  </IosPage>
</template>
