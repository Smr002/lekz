<script setup lang="ts">
import type { LoginField } from '~/composables/useLoginForm'

defineProps<{
  pending: boolean
  formError: string | null
  fieldErrors: Partial<Record<LoginField, string>>
}>()
const emit = defineEmits<{ submit: [values: { email: string; password: string }] }>()

const { t } = useI18n()
const email = ref('')
const password = ref('')
</script>

<template>
  <form class="space-y-4" novalidate @submit.prevent="emit('submit', { email, password })">
    <UiTextField v-model="email" :label="t('auth.fields.email')" type="email" autocomplete="email" :error="fieldErrors.email" />
    <UiTextField
      v-model="password"
      :label="t('auth.fields.password')"
      type="password"
      autocomplete="current-password"
      :error="fieldErrors.password"
    />
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('auth.login.submit') }}</UiButton>
  </form>
</template>
