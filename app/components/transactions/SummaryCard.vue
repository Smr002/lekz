<script setup lang="ts">
import { netMinor, type CurrencyTotals } from '#shared/reports/summary'

defineProps<{ totals: CurrencyTotals[] }>()
const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <section class="space-y-3">
    <p v-if="totals.length === 0" class="rounded-xl bg-surface px-4 py-6 text-center text-secondary">{{ t('transactions.empty') }}</p>
    <article v-for="entry in totals" :key="entry.currency" class="rounded-xl bg-surface p-4">
      <p class="text-[13px] uppercase tracking-wide text-secondary">{{ entry.currency }}</p>
      <p class="mt-1 text-[2rem] font-bold tabular-nums" :class="netMinor(entry) < 0 ? 'text-danger' : ''">
        {{ money(netMinor(entry), entry.currency) }}
      </p>
      <div class="mt-2 flex justify-between text-[15px] tabular-nums">
        <span class="text-success">↑ {{ money(entry.incomeMinor, entry.currency) }}</span>
        <span class="text-danger">↓ {{ money(entry.expenseMinor, entry.currency) }}</span>
      </div>
    </article>
  </section>
</template>
