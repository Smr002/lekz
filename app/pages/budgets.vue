<script setup lang="ts">
const { t } = useI18n()
const reports = useReports()
const { month, progress } = reports
const { budgets, canManage } = useBudgets()
const { categories } = useReferenceData()
const editor = useBudgetEditor(month)

const expenseCategories = computed(() => categories.value.filter((category) => category.kind === 'expense'))
</script>

<template>
  <IosPage :title="t('nav.budgets')">
    <template #action>
      <button v-if="canManage" type="button" class="pb-1 text-[17px] font-semibold text-accent" @click="editor.open(null)">{{ t('budgets.add') }}</button>
    </template>
    <MonthSwitcher :month="month" @previous="reports.previous" @next="reports.next" />
    <IosGroup v-if="progress.length > 0">
      <BudgetProgressRow
        v-for="entry in progress"
        :key="`${entry.categoryId}-${entry.currency}`"
        :progress="entry"
        :can-manage="canManage"
        @edit="editor.open({ categoryId: entry.categoryId, currency: entry.currency, amountMinor: entry.budgetMinor })"
      />
    </IosGroup>
    <p v-else class="rounded-xl bg-surface px-4 py-6 text-center text-secondary">{{ t(budgets.length > 0 ? 'budgets.noneThisMonth' : 'budgets.empty') }}</p>
    <p class="px-1 text-[13px] text-secondary">{{ t('budgets.privacyNote') }}</p>
    <BudgetSheet
      v-if="editor.isOpen.value"
      :categories="expenseCategories"
      :initial="editor.target.value"
      :month="month"
      :pending="editor.pending.value"
      :error-message="editor.errorMessage.value"
      :amount-error="editor.amountError.value"
      @save="editor.save"
      @close="editor.close"
    />
  </IosPage>
</template>
