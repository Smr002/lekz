<script setup lang="ts">
import { microToInputText } from '#shared/money/parse-rate'

const { t } = useI18n()
const { shortDate } = useFormat()
const rates = useRates()
</script>

<template>
  <IosPage from-more :title="t('rates.title')">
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
    <p v-else class="empty-state">{{ t('rates.empty') }}</p>
    <section v-if="rates.canManage.value" class="panel space-y-4 p-4 sm:p-5">
      <h2 class="section-title">{{ t('rates.add') }}</h2>
      <RateForm :pending="rates.pending.value" :form-error="rates.errorMessage.value" :rate-error="rates.rateError.value" @submit="rates.setRate" />
    </section>
  </IosPage>
</template>
