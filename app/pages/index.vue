<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const { current, errorMessage } = useHouseholds()
const { days, totals, month } = useMonthTransactions()
const { monthLabel } = useFormat()
const editor = useTransactionEditor()

const recentDays = computed(() => days.value.slice(0, 2))
</script>

<template>
  <IosPage :title="current?.name ?? t('app.name')">
    <SyncBadge />
    <p v-if="errorMessage" role="alert" class="text-danger">{{ errorMessage }}</p>
    <QuickEntry />
    <section class="space-y-2">
      <h2 class="px-1 text-[13px] uppercase tracking-wide text-secondary">{{ monthLabel(month) }}</h2>
      <SummaryCard :totals="totals" />
    </section>
    <TransactionList :days="recentDays" @select="editor.open" />
    <NuxtLink v-if="days.length > 0" :to="ROUTES.transactions" class="block text-center text-[17px] text-accent">
      {{ t('transactions.seeAll') }}
    </NuxtLink>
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
