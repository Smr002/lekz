<script setup lang="ts">
const { t } = useI18n()
const recurring = useRecurring()
const form = useRecurringForm()
const formKey = ref(0)

// The household may still be loading when the page opens, so load again once it is known.
watch(() => recurring.householdId.value, () => recurring.load(), { immediate: true })

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <IosPage from-more :title="t('nav.recurring')">
    <p v-if="recurring.errorMessage.value" role="alert" class="text-danger">{{ recurring.errorMessage.value }}</p>
    <IosGroup v-if="recurring.rules.value.length > 0">
      <RecurringRuleRow v-for="rule in recurring.rules.value" :key="rule.id" :rule="rule" :can-delete="recurring.canDelete(rule)" @remove="recurring.remove(rule.id)" />
    </IosGroup>
    <p v-else class="empty-state">{{ t('recurring.empty') }}</p>
    <section v-if="recurring.canCreate.value" class="panel space-y-4 p-4 sm:p-5">
      <h2 class="section-title">{{ t('recurring.add') }}</h2>
      <RecurringForm :key="formKey" :pending="form.pending.value" :form-error="form.errorMessage.value" :field-errors="form.fieldErrors.value" @submit="handleSubmit" />
    </section>
  </IosPage>
</template>
