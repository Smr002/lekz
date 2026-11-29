<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const reports = useReports()
const { month, totals, converted, expenseBreakdown, progress } = reports
const { categoryById } = useReferenceData()
</script>

<template>
  <IosPage :title="t('nav.reports')">
    <MonthSwitcher :month="month" @previous="reports.previous" @next="reports.next" />
    <SummaryCard :totals="totals" />
    <ConvertedSummary v-if="converted" :totals="converted" />
    <IosGroup v-if="progress.length > 0" :title="t('nav.budgets')">
      <BudgetProgressRow v-for="entry in progress.slice(0, 3)" :key="`${entry.categoryId}-${entry.currency}`" :progress="entry" :can-manage="false" />
    </IosGroup>
    <NuxtLink v-if="categoryById.size > 0" :to="ROUTES.budgets" class="block text-center text-[17px] text-accent">{{ t('reports.allBudgets') }}</NuxtLink>
    <CategoryBreakdown v-for="entry in expenseBreakdown" :key="entry.currency" :breakdown="entry" />
    <TrendBars v-for="entry in totals" :key="entry.currency" :currency="entry.currency" :points="reports.trendFor(entry.currency)" />
  </IosPage>
</template>
