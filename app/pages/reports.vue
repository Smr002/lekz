<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const reports = useReports()
const { month, totals, converted, usage, expenseBreakdown, progress } = reports
const { categoryById } = useReferenceData()
</script>

<template>
  <IosPage wide :title="t('nav.reports')">
    <MonthSwitcher :month="month" @previous="reports.previous" @next="reports.next" />
    <SummaryCard :totals="totals" />
    <ConvertedSummary v-if="converted" :totals="converted" />
    <IncomeUsageCard v-if="usage" :usage="usage" />
    <IosGroup v-if="progress.length > 0" :title="t('nav.budgets')">
      <BudgetProgressRow v-for="entry in progress.slice(0, 3)" :key="`${entry.categoryId}-${entry.currency}`" :progress="entry" :can-manage="false" />
    </IosGroup>
    <NuxtLink v-if="categoryById.size > 0" :to="ROUTES.budgets" class="action-link bg-tint">{{ t('reports.allBudgets') }}</NuxtLink>
    <div v-if="expenseBreakdown.length || totals.length" class="grid items-start gap-6 md:grid-cols-2">
      <div v-if="expenseBreakdown.length" class="min-w-0 space-y-6">
        <CategoryBreakdown v-for="entry in expenseBreakdown" :key="entry.currency" :breakdown="entry" />
      </div>
      <div v-if="totals.length" class="min-w-0 space-y-6">
        <TrendBars v-for="entry in totals" :key="entry.currency" :currency="entry.currency" :points="reports.trendFor(entry.currency)" />
      </div>
    </div>
  </IosPage>
</template>
