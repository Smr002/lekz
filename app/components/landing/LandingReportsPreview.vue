<script setup lang="ts">
import type { MonthTrendPoint } from '#shared/reports/trend'

const { t } = useI18n()
const { money } = useFormat()
const points: MonthTrendPoint[] = [
  { month: '2026-02', incomeMinor: 6900000, expenseMinor: 4400000 },
  { month: '2026-03', incomeMinor: 7300000, expenseMinor: 5600000 },
  { month: '2026-04', incomeMinor: 6900000, expenseMinor: 4200000 },
  { month: '2026-05', incomeMinor: 8000000, expenseMinor: 4900000 },
  { month: '2026-06', incomeMinor: 7450000, expenseMinor: 4300000 },
  { month: '2026-07', incomeMinor: 8420000, expenseMinor: 3820000 },
]
</script>

<template>
  <div class="landing-demo min-w-0 space-y-5 rounded-[2rem] border p-4 sm:p-6">
    <TrendBars currency="ALL" :points="points" />
    <IosGroup :title="t('nav.budgets')">
      <div class="space-y-3 px-4 py-3">
        <div class="flex flex-wrap justify-between gap-x-2 text-sm font-semibold">
          <span>{{ t('landing.preview.groceries') }}</span>
          <span class="tabular-nums">{{ money(1840000, 'ALL') }} / {{ money(2500000, 'ALL') }}</span>
        </div>
        <ProgressBar :ratio="1840000 / 2500000" />
      </div>
    </IosGroup>
  </div>
</template>
