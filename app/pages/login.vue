<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { pending, formError, fieldErrors, submit } = useLoginForm()
</script>

<template>
  <IosPage :title="t('auth.login.title')">
    <AuthLoginForm :pending="pending" :form-error="formError" :field-errors="fieldErrors" @submit="submit" />
    <p class="text-center text-[15px]">
      {{ t('auth.login.noAccount') }}
      <NuxtLink :to="ROUTES.signup" class="font-semibold text-accent">{{ t('auth.signup.title') }}</NuxtLink>
    </p>
  </IosPage>
</template>
