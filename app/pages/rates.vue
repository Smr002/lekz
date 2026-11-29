<script setup lang="ts">
import { microToInputText } from '#shared/money/parse-rate'

const { t } = useI18n()
const { shortDate } = useFormat()
const rates = useRates()
</script>

<template>
  <IosPage :title="t('rates.title')">
    <p class="px-1 text-[15px] text-secondary">{{ t('rates.explain') }}</p>
    <IosGroup v-if="rates.history.value.length > 0">
      <IosRow
        v-for="rate in rates.history.value"
        :key="rate.rateDate + rate.currency"
        :title="rate.currency"
        :subtitle="shortDate(rate.rateDate)"
        :value="`${microToInputText(rate.rateMicro)} ALL`"
      />
    </IosGroup>
    <p v-else class="rounded-xl bg-surface px-4 py-6 text-center text-secondary">{{ t('rates.empty') }}</p>
    <section v-if="rates.canManage.value" class="space-y-3">
      <h2 class="px-1 text-[13px] uppercase tracking-wide text-secondary">{{ t('rates.add') }}</h2>
      <RateForm :pending="rates.pending.value" :form-error="rates.errorMessage.value" :rate-error="rates.rateError.value" @submit="rates.setRate" />
    </section>
  </IosPage>
</template>
