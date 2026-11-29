<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'
import type { ConvertedTotals } from '#shared/reports/converted'

defineProps<{ totals: ConvertedTotals }>()
const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <article class="rounded-xl bg-surface p-4">
    <p class="text-[13px] uppercase tracking-wide text-secondary">{{ t('reports.convertedIn', { currency: totals.currency }) }}</p>
    <div class="mt-2 flex justify-between text-[17px] tabular-nums">
      <span class="text-success">↑ {{ money(totals.incomeMinor, totals.currency) }}</span>
      <span class="text-danger">↓ {{ money(totals.expenseMinor, totals.currency) }}</span>
    </div>
    <NuxtLink v-if="totals.unconverted > 0" :to="ROUTES.rates" class="mt-2 block text-[13px] text-warning">
      {{ t('reports.missingRates', { count: totals.unconverted }) }}
    </NuxtLink>
  </article>
</template>
