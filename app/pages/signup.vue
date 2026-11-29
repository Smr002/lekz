<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { pending, formError, fieldErrors, submit } = useSignupForm()
</script>

<template>
  <IosPage :title="t('auth.signup.title')">
    <AuthSignupForm :pending="pending" :form-error="formError" :field-errors="fieldErrors" @submit="submit" />
    <p class="text-center text-[15px]">
      {{ t('auth.signup.haveAccount') }}
      <NuxtLink :to="ROUTES.login" class="font-semibold text-accent">{{ t('auth.login.title') }}</NuxtLink>
    </p>
  </IosPage>
</template>
