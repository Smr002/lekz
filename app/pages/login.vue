<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { pending, formError, fieldErrors, submit } = useLoginForm()
</script>

<template>
  <main class="mx-auto max-w-sm space-y-6 p-6">
    <h1 class="text-2xl font-semibold">{{ t('auth.login.title') }}</h1>
    <AuthLoginForm :pending="pending" :form-error="formError" :field-errors="fieldErrors" @submit="submit" />
    <p class="text-sm">
      {{ t('auth.login.noAccount') }}
      <NuxtLink :to="ROUTES.signup" class="font-medium text-emerald-700">{{ t('auth.signup.title') }}</NuxtLink>
    </p>
  </main>
</template>
