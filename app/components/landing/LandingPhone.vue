<script setup lang="ts">
import type { CurrencyTotals } from '#shared/reports/summary'

const { t } = useI18n()
const { money } = useFormat()

const totals: CurrencyTotals[] = [{ currency: 'ALL', incomeMinor: 8420000, expenseMinor: 3820000 }]
const activity = [
  { key: 'coffee', amountMinor: 30000, icon: '↘' },
  { key: 'groceries', amountMinor: 245000, icon: '↘' },
]
</script>

<template>
  <figure class="landing-device relative mx-auto w-full max-w-[19.5rem]">
    <div class="landing-device-frame" aria-hidden="true">
      <div class="landing-device-screen">
        <div class="mx-auto mb-6 mt-1 h-5 w-[5.5rem] rounded-full bg-[#0d1914]" />
        <div class="flex items-center justify-between gap-2">
          <p class="text-[1.7rem] font-bold leading-none tracking-[-0.055em]">{{ t('landing.preview.household') }}</p>
          <img src="/icon-192.png" width="26" height="26" alt="" class="rounded-lg">
        </div>
        <div class="panel mt-4 space-y-2.5 p-3">
          <p class="flex items-center gap-2 text-sm font-bold">
            <span class="grid size-6 place-items-center rounded-lg bg-tint text-base text-accent">+</span>
            {{ t('transactions.quickEntry') }}
          </p>
          <p class="rounded-lg bg-canvas px-2.5 py-2 text-sm text-secondary">{{ t('landing.preview.entry') }}</p>
        </div>
        <p class="section-title mb-2 mt-4">{{ t('landing.preview.month') }}</p>
        <SummaryCard :totals="totals" />
        <p class="mb-2 mt-4 text-sm font-bold">{{ t('transactions.recentActivity') }}</p>
        <IosGroup>
          <IosRow
            v-for="item in activity"
            :key="item.key"
            :title="t(`landing.preview.${item.key}`)"
            :value="`−${money(item.amountMinor, 'ALL')}`"
          >
            <template #leading>
              <span class="grid size-7 place-items-center rounded-lg bg-tint text-accent">{{ item.icon }}</span>
            </template>
          </IosRow>
        </IosGroup>
        <div class="mx-auto mt-4 h-1 w-20 rounded-full bg-label/50" />
      </div>
    </div>
    <figcaption class="sr-only">{{ t('landing.preview.caption') }}</figcaption>
  </figure>
</template>
