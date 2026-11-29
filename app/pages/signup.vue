<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const route = useRoute()
const { pending, formError, fieldErrors, submit } = useSignupForm()
</script>

<template>
  <IosPage class="!px-0 !pt-6 !pb-0" :title="t('auth.signup.title')">
    <AuthSignupForm :pending="pending" :form-error="formError" :field-errors="fieldErrors" @submit="submit" />
    <p class="text-center text-[15px]">
      {{ t('auth.signup.haveAccount') }}
      <NuxtLink :to="{ path: ROUTES.login, query: route.query }" class="font-semibold text-accent">{{ t('auth.login.title') }}</NuxtLink>
    </p>
  </IosPage>
</template>
