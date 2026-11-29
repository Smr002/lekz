<script setup lang="ts">
import { CURRENCIES, type Currency } from '#shared/constants/currencies'

defineProps<{ error?: string }>()
const amount = defineModel<string>('amount', { required: true })
const currency = defineModel<Currency>('currency', { required: true })

const { t } = useI18n()
const options = CURRENCIES.map((value) => ({ value, label: value }))
</script>

<template>
  <div class="grid grid-cols-[1fr_6rem] items-start gap-3">
    <UiTextField v-model="amount" :label="t('income.label')" inputmode="decimal" :error="error" />
    <UiSelect v-model="currency" :label="t('wallets.fields.currency')" :options="options" />
  </div>
</template>
