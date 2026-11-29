<script setup lang="ts">
const { t } = useI18n()
const recurring = useRecurring()
const form = useRecurringForm()
const formKey = ref(0)

onMounted(recurring.load)

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <IosPage :title="t('nav.recurring')">
    <p v-if="recurring.errorMessage.value" role="alert" class="text-danger">{{ recurring.errorMessage.value }}</p>
    <IosGroup v-if="recurring.rules.value.length > 0">
      <RecurringRuleRow v-for="rule in recurring.rules.value" :key="rule.id" :rule="rule" :can-delete="recurring.canDelete(rule)" @remove="recurring.remove(rule.id)" />
    </IosGroup>
    <p v-else class="rounded-xl bg-surface px-4 py-6 text-center text-secondary">{{ t('recurring.empty') }}</p>
    <section v-if="recurring.canCreate.value" class="space-y-3">
      <h2 class="px-1 text-[13px] uppercase tracking-wide text-secondary">{{ t('recurring.add') }}</h2>
      <RecurringForm :key="formKey" :pending="form.pending.value" :form-error="form.errorMessage.value" :field-errors="form.fieldErrors.value" @submit="handleSubmit" />
    </section>
  </IosPage>
</template>
