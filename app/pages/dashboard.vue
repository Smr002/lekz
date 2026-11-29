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
  <IosPage wide :title="current?.name ?? t('app.name')">
    <SyncBadge />
    <p v-if="errorMessage" role="alert" class="text-danger">{{ errorMessage }}</p>
    <div class="grid items-start gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div class="min-w-0 space-y-6">
        <QuickEntry />
        <section class="space-y-2">
          <h2 class="section-title">{{ monthLabel(month) }}</h2>
          <SummaryCard :totals="totals" />
        </section>
      </div>
      <section v-if="recentDays.length" class="min-w-0 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-x-2">
          <h2 class="px-1 text-xl font-bold tracking-tight">{{ t('transactions.recentActivity') }}</h2>
          <NuxtLink :to="ROUTES.transactions" class="action-link">
            {{ t('transactions.seeAll') }}
            <span aria-hidden="true">›</span>
          </NuxtLink>
        </div>
        <TransactionList :days="recentDays" @select="editor.open" />
      </section>
    </div>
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
