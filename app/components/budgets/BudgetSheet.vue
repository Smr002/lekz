<script setup lang="ts">
import { CURRENCIES, type Currency } from '#shared/constants/currencies'
import { minorToInputText } from '#shared/money/format-amount'

const props = defineProps<{
  categories: { id: string; name: string }[]
  initial: { categoryId: string; currency: Currency; amountMinor: number } | null
  month: string
  pending: boolean
  errorMessage: string | null
  amountError: string | null
}>()
const emit = defineEmits<{ save: [values: { categoryId: string; currency: Currency; amount: string }]; close: [] }>()

const { t } = useI18n()
const { monthLabel } = useFormat()
const categoryId = ref(props.initial?.categoryId ?? props.categories[0]?.id ?? '')
const currency = ref<Currency>(props.initial?.currency ?? CURRENCIES[0])
const amount = ref(props.initial ? minorToInputText(props.initial.amountMinor) : '')

const categoryOptions = computed(() => props.categories.map((category) => ({ value: category.id, label: category.name })))
const currencyOptions = CURRENCIES.map((value) => ({ value, label: value }))
</script>

<template>
  <IosSheet :open="true" :title="t('budgets.edit')" @close="emit('close')">
    <form class="space-y-3" novalidate @submit.prevent="emit('save', { categoryId, currency, amount })">
      <UiSelect v-model="categoryId" :label="t('transactions.category')" :options="categoryOptions" />
      <UiSelect v-model="currency" :label="t('wallets.fields.currency')" :options="currencyOptions" />
      <UiTextField v-model="amount" :label="t('budgets.monthlyAmount')" inputmode="decimal" :error="amountError ?? undefined" />
      <p class="px-1 text-[13px] text-secondary">{{ t('budgets.appliesFrom', { month: monthLabel(month) }) }}</p>
      <p v-if="errorMessage" role="alert" class="text-[13px] text-danger">{{ errorMessage }}</p>
      <UiButton type="submit" :loading="pending">{{ t('common.save') }}</UiButton>
    </form>
  </IosSheet>
</template>
