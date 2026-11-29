<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { pending, formError, fieldErrors, submit } = useSignupForm()
</script>

<template>
  <main class="mx-auto max-w-sm space-y-6 p-6">
    <h1 class="text-2xl font-semibold">{{ t('auth.signup.title') }}</h1>
    <AuthSignupForm :pending="pending" :form-error="formError" :field-errors="fieldErrors" @submit="submit" />
    <p class="text-sm">
      {{ t('auth.signup.haveAccount') }}
      <NuxtLink :to="ROUTES.login" class="font-medium text-emerald-700">{{ t('auth.login.title') }}</NuxtLink>
    </p>
  </main>
</template>
