<script setup lang="ts">
import { CURRENCIES } from '#shared/constants/currencies'
import type { WalletFormField, WalletFormValues } from '~/composables/useWalletForm'

const props = defineProps<{
  pending: boolean
  formError: string | null
  fieldErrors: Partial<Record<WalletFormField, string>>
  canCreateShared: boolean
  canCreatePrivate: boolean
}>()
const emit = defineEmits<{ submit: [values: WalletFormValues] }>()

const { t } = useI18n()
const name = ref('')
const currency = ref<WalletFormValues['currency']>(CURRENCIES[0])
const openingBalance = ref('')
const isShared = ref(props.canCreateShared)

const currencyOptions = CURRENCIES.map((value) => ({ value, label: value }))
const canChooseSharing = computed(() => props.canCreateShared && props.canCreatePrivate)
</script>

<template>
  <form class="space-y-4" novalidate @submit.prevent="emit('submit', { name, currency, openingBalance, isShared })">
    <UiTextField v-model="name" :label="t('wallets.fields.name')" :error="fieldErrors.name" />
    <UiSelect v-model="currency" :label="t('wallets.fields.currency')" :options="currencyOptions" />
    <UiTextField v-model="openingBalance" :label="t('wallets.fields.openingBalance')" :error="fieldErrors.openingBalance" />
    <label v-if="canChooseSharing" class="flex items-center gap-2 text-sm">
      <input v-model="isShared" type="checkbox">
      {{ t('wallets.fields.shared') }}
    </label>
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('wallets.add') }}</UiButton>
  </form>
</template>
