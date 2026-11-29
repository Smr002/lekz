<script setup lang="ts">
import { netMinor, type CurrencyTotals } from '#shared/reports/summary'

defineProps<{ totals: CurrencyTotals[] }>()
const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <p v-if="totals.length === 0" class="empty-state">{{ t('transactions.empty') }}</p>
  <div v-else class="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
    <article
      v-for="entry in totals"
      :key="entry.currency"
      class="balance-card min-w-0 rounded-panel border border-white/15 p-4 text-white shadow-panel sm:p-5"
    >
      <div class="flex items-center justify-between gap-2">
        <p class="text-xs font-semibold text-emerald-50">{{ t('transactions.monthlyNet') }}</p>
        <span class="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wider">{{ entry.currency }}</span>
      </div>
      <p class="mt-2 text-[clamp(1.625rem,5vw,2.25rem)] leading-tight font-bold tracking-tight wrap-anywhere tabular-nums">
        {{ money(netMinor(entry), entry.currency) }}
      </p>
      <dl class="mt-4 grid grid-cols-2 gap-2 border-t border-white/25 pt-3">
        <div class="min-w-0">
          <dt class="text-xs text-emerald-50"><span aria-hidden="true">↗ </span>{{ t('reports.income') }}</dt>
          <dd class="mt-0.5 text-sm font-semibold wrap-anywhere tabular-nums">{{ money(entry.incomeMinor, entry.currency) }}</dd>
        </div>
        <div class="min-w-0">
          <dt class="text-xs text-emerald-50"><span aria-hidden="true">↘ </span>{{ t('reports.expense') }}</dt>
          <dd class="mt-0.5 text-sm font-semibold wrap-anywhere tabular-nums">{{ money(entry.expenseMinor, entry.currency) }}</dd>
        </div>
      </dl>
    </article>
  </div>
</template>

<style scoped>
.balance-card {
  background:
    repeating-radial-gradient(ellipse at 108% -24%, transparent 0 17px, #d2fff51a 18px 19px, transparent 20px 32px),
    linear-gradient(125deg, #122f29, #164a3c 55%, #176750);
}
</style>
