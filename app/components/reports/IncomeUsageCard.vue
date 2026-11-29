<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'
import type { IncomeUsage } from '#shared/reports/income-usage'

const props = defineProps<{ usage: IncomeUsage }>()
const { t } = useI18n()
const { money } = useFormat()

const tone = computed(() => ({ ok: 'accent', warning: 'warning', over: 'danger' }) as const)
const remaining = computed(() =>
  props.usage.remainingMinor >= 0
    ? t('income.left', { amount: money(props.usage.remainingMinor, props.usage.currency) })
    : t('income.over', { amount: money(-props.usage.remainingMinor, props.usage.currency) }),
)
</script>

<template>
  <article class="panel space-y-2 p-4">
    <p class="section-title">{{ t('income.usageTitle') }}</p>
    <div class="flex items-baseline justify-between gap-3">
      <p class="text-[2rem] font-bold tabular-nums" :class="usage.status === 'over' ? 'text-danger' : ''">{{ usage.percentSpent }}%</p>
      <p class="text-[15px] tabular-nums text-secondary">{{ money(usage.spentMinor, usage.currency) }} / {{ money(usage.incomeMinor, usage.currency) }}</p>
    </div>
    <ProgressBar :ratio="usage.ratio" :tone="tone[usage.status]" />
    <p class="text-[13px]" :class="usage.status === 'over' ? 'text-danger' : 'text-secondary'">{{ remaining }}</p>
    <NuxtLink v-if="usage.unconverted > 0" :to="ROUTES.rates" class="block text-[13px] text-warning">
      {{ t('reports.missingRates', { count: usage.unconverted }) }}
    </NuxtLink>
  </article>
</template>
