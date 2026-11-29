<script setup lang="ts">
import { CATEGORY_KINDS } from '#shared/constants/categories'
import { RECURRENCE_FREQUENCIES } from '#shared/constants/recurring'
import { localIsoDate } from '#shared/dates/month'
import type { RecurringField, RecurringFormValues } from '~/composables/useRecurringForm'

defineProps<{ pending: boolean; formError: string | null; fieldErrors: Partial<Record<RecurringField, string>> }>()
const emit = defineEmits<{ submit: [values: RecurringFormValues] }>()

const { t } = useI18n()
const { activeWallets, categories } = useReferenceData()

const amount = ref('')
const type = ref<RecurringFormValues['type']>('expense')
const categoryId = ref('')
const walletId = ref(activeWallets.value[0]?.id ?? '')
const note = ref('')
const frequency = ref<RecurringFormValues['frequency']>('monthly')
const startsOn = ref(localIsoDate(new Date()))
const endsOn = ref('')
const isPrivate = ref(false)

const typeOptions = CATEGORY_KINDS.map((value) => ({ value, label: t(`categories.kinds.${value}`) }))
const frequencyOptions = RECURRENCE_FREQUENCIES.map((value) => ({ value, label: t(`recurring.frequencies.${value}`) }))
const walletOptions = computed(() => activeWallets.value.map((wallet) => ({ value: wallet.id, label: wallet.name })))
const categoryOptions = computed(() => [
  { value: '', label: t('transactions.uncategorized') },
  ...categories.value.filter((category) => category.kind === type.value).map((category) => ({ value: category.id, label: category.name })),
])
const canMakePrivate = computed(() => activeWallets.value.find((wallet) => wallet.id === walletId.value)?.isShared === true)

watch(type, () => (categoryId.value = ''))
watch(activeWallets, (wallets) => {
  if (!walletId.value) walletId.value = wallets[0]?.id ?? ''
})
</script>

<template>
  <form class="space-y-3" novalidate @submit.prevent="emit('submit', { amount, type, categoryId, walletId, note, frequency, startsOn, endsOn, isPrivate })">
    <UiTextField v-model="amount" :label="t('transactions.amount')" inputmode="decimal" :error="fieldErrors.amount" />
    <UiSelect v-model="type" :label="t('transactions.type')" :options="typeOptions" />
    <UiSelect v-model="categoryId" :label="t('transactions.category')" :options="categoryOptions" />
    <UiSelect v-model="walletId" :label="t('transactions.wallet')" :options="walletOptions" />
    <UiTextField v-model="note" :label="t('transactions.note')" />
    <UiSelect v-model="frequency" :label="t('recurring.frequency')" :options="frequencyOptions" />
    <label class="block">
      <span class="mb-1 block px-1 text-[13px] text-secondary">{{ t('recurring.startsOn') }}</span>
      <input v-model="startsOn" type="date" class="min-h-11 w-full rounded-xl bg-surface px-4 py-2.5 text-[17px]">
    </label>
    <label class="block">
      <span class="mb-1 block px-1 text-[13px] text-secondary">{{ t('recurring.endsOn') }}</span>
      <input v-model="endsOn" type="date" class="min-h-11 w-full rounded-xl bg-surface px-4 py-2.5 text-[17px]">
    </label>
    <label v-if="canMakePrivate" class="flex items-center gap-2 px-1 text-[15px]">
      <input v-model="isPrivate" type="checkbox" class="h-5 w-5">
      {{ t('transactions.makePrivate') }}
    </label>
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('recurring.add') }}</UiButton>
  </form>
</template>
