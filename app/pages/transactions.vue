<script setup lang="ts">
const { t } = useI18n()
const { days, totals, month, previous, next } = useMonthTransactions()
const editor = useTransactionEditor()
</script>

<template>
  <IosPage :title="t('nav.transactions')">
    <MonthSwitcher :month="month" @previous="previous" @next="next" />
    <SummaryCard :totals="totals" />
    <TransactionList :days="days" @select="editor.open" />
    <TransactionEditSheet
      v-if="editor.selected.value"
      :transaction="editor.selected.value"
      :can-edit="editor.canEdit.value"
      :field-errors="editor.fieldErrors.value"
      @save="editor.save"
      @remove="editor.remove"
      @close="editor.close"
    />
  </IosPage>
</template>
