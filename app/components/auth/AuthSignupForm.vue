<script setup lang="ts">
import { CURRENCIES, type Currency } from '#shared/constants/currencies'
import type { SignupField, SignupValues } from '~/composables/useSignupForm'

defineProps<{
  pending: boolean
  formError: string | null
  fieldErrors: Partial<Record<SignupField, string>>
}>()
const emit = defineEmits<{ submit: [values: SignupValues] }>()

const { t } = useI18n()
const name = ref('')
const email = ref('')
const password = ref('')
const income = ref('')
const incomeCurrency = ref<Currency>(CURRENCIES[0])
</script>

<template>
  <form class="space-y-4" novalidate @submit.prevent="emit('submit', { name, email, password, income, incomeCurrency })">
    <UiTextField v-model="name" :label="t('auth.fields.name')" autocomplete="name" :error="fieldErrors.name" />
    <UiTextField v-model="email" :label="t('auth.fields.email')" type="email" autocomplete="email" :error="fieldErrors.email" />
    <UiTextField
      v-model="password"
      :label="t('auth.fields.password')"
      type="password"
      autocomplete="new-password"
      :error="fieldErrors.password"
    />
    <IncomeFields v-model:amount="income" v-model:currency="incomeCurrency" :error="fieldErrors.income" />
    <p class="-mt-2 px-1 text-[13px] text-secondary">{{ t('income.optional') }}</p>
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('auth.signup.submit') }}</UiButton>
  </form>
</template>
