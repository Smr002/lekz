<script setup lang="ts">
import type { CurrencyBreakdown } from '#shared/reports/breakdown'

defineProps<{ breakdown: CurrencyBreakdown }>()
const { t } = useI18n()
const { money } = useFormat()
const { categoryById } = useReferenceData()
</script>

<template>
  <IosGroup :title="`${t('reports.byCategory')} · ${breakdown.currency}`">
    <div v-for="entry in breakdown.entries" :key="entry.categoryId ?? 'none'" class="space-y-1.5 px-4 py-2.5">
      <div class="flex flex-wrap justify-between gap-x-3 text-sm font-semibold">
        <span class="min-w-0 wrap-anywhere">{{ categoryById.get(entry.categoryId ?? '')?.name ?? t('transactions.uncategorized') }}</span>
        <span class="tabular-nums">{{ money(entry.totalMinor, breakdown.currency) }}</span>
      </div>
      <ProgressBar :ratio="entry.share" />
    </div>
  </IosGroup>
</template>
