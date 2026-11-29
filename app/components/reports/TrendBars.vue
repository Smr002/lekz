<script setup lang="ts">
import type { Currency } from '#shared/constants/currencies'
import type { MonthTrendPoint } from '#shared/reports/trend'

const props = defineProps<{ currency: Currency; points: MonthTrendPoint[] }>()
const { t, locale } = useI18n()

const peak = computed(() => Math.max(1, ...props.points.flatMap((point) => [point.incomeMinor, point.expenseMinor])))
const heightOf = (amountMinor: number) => `${Math.max(2, Math.round((amountMinor / peak.value) * 100))}%`
const label = (month: string) => new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))
</script>

<template>
  <IosGroup :title="`${t('reports.trend')} · ${currency}`">
    <div class="flex h-36 items-end gap-2 px-4 pb-3 pt-4">
      <div v-for="point in points" :key="point.month" class="flex h-full flex-1 flex-col items-center justify-end gap-1">
        <div class="flex h-full w-full items-end justify-center gap-0.5">
          <div class="w-1/2 rounded-t bg-success" :style="{ height: heightOf(point.incomeMinor) }" :title="t('reports.income')" />
          <div class="w-1/2 rounded-t bg-danger" :style="{ height: heightOf(point.expenseMinor) }" :title="t('reports.expense')" />
        </div>
        <span class="text-[11px] capitalize text-secondary">{{ label(point.month) }}</span>
      </div>
    </div>
  </IosGroup>
</template>
