<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'
import type { ConvertedTotals } from '#shared/reports/converted'

defineProps<{ totals: ConvertedTotals }>()
const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <article class="panel space-y-3 p-4 sm:p-5">
    <p class="section-title">{{ t('reports.convertedIn', { currency: totals.currency }) }}</p>
    <dl class="grid grid-cols-2 gap-3">
      <div class="min-w-0 rounded-xl bg-tint p-3">
        <dt class="text-xs font-semibold text-secondary">{{ t('reports.income') }}</dt>
        <dd class="mt-1 font-bold wrap-anywhere text-success tabular-nums">{{ money(totals.incomeMinor, totals.currency) }}</dd>
      </div>
      <div class="min-w-0 rounded-xl bg-danger/10 p-3">
        <dt class="text-xs font-semibold text-secondary">{{ t('reports.expense') }}</dt>
        <dd class="mt-1 font-bold wrap-anywhere text-danger tabular-nums">{{ money(totals.expenseMinor, totals.currency) }}</dd>
      </div>
    </dl>
    <NuxtLink v-if="totals.unconverted > 0" :to="ROUTES.rates" class="action-link justify-start px-0 text-warning">
      {{ t('reports.missingRates', { count: totals.unconverted }) }}
    </NuxtLink>
  </article>
</template>
