<script setup lang="ts">
import type { Currency } from '#shared/constants/currencies'

const { t } = useI18n()
const incomeState = useIncome()
const amount = ref('')
const currency = ref<Currency>(incomeState.defaultCurrency)
const saved = ref(false)

watch(
  incomeState.income,
  (income) => {
    amount.value = incomeState.amountText.value
    if (income.currency) currency.value = income.currency
  },
  { immediate: true },
)

async function submit(): Promise<void> {
  saved.value = await incomeState.save(amount.value, currency.value)
}
</script>

<template>
  <form class="space-y-3" novalidate @submit.prevent="submit">
    <h2 class="section-title">{{ t('income.title') }}</h2>
    <IncomeFields v-model:amount="amount" v-model:currency="currency" :error="incomeState.amountError.value ?? undefined" />
    <p class="px-1 text-[13px] text-secondary">{{ t('income.hint') }}</p>
    <p v-if="incomeState.errorMessage.value" role="alert" class="text-[13px] text-danger">{{ incomeState.errorMessage.value }}</p>
    <p v-else-if="saved" role="status" class="text-[13px] text-success">{{ t('income.saved') }}</p>
    <UiButton type="submit" :loading="incomeState.pending.value">{{ t('common.save') }}</UiButton>
  </form>
</template>
