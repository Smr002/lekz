<script setup lang="ts">
import { CURRENCIES, PIVOT_CURRENCY, type Currency } from '#shared/constants/currencies'
import { localIsoDate } from '#shared/dates/month'

defineProps<{ pending: boolean; formError: string | null; rateError: string | null }>()
const emit = defineEmits<{ submit: [values: { currency: Currency; rate: string; rateDate: string }] }>()

const { t } = useI18n()
const options = CURRENCIES.filter((currency) => currency !== PIVOT_CURRENCY).map((value) => ({ value, label: value }))
const currency = ref<Currency>(options[0]?.value ?? 'EUR')
const rate = ref('')
const rateDate = ref(localIsoDate(new Date()))
</script>

<template>
  <form class="space-y-3" novalidate @submit.prevent="emit('submit', { currency, rate, rateDate })">
    <UiSelect v-model="currency" :label="t('wallets.fields.currency')" :options="options" />
    <UiTextField v-model="rate" :label="t('rates.inAll', { currency })" inputmode="decimal" :error="rateError ?? undefined" />
    <label class="block">
      <span class="mb-1 block px-1 text-[13px] text-secondary">{{ t('transactions.date') }}</span>
      <input v-model="rateDate" type="date" class="min-h-11 w-full rounded-xl bg-surface px-4 py-2.5 text-[17px]">
    </label>
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('rates.save') }}</UiButton>
  </form>
</template>
