<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const { signOut } = useAuth()
const { current, loading, errorMessage, load } = useHouseholds()

onMounted(load)

async function handleSignOut(): Promise<void> {
  await signOut()
  await navigateTo(ROUTES.login)
}
</script>

<template>
  <main class="mx-auto max-w-md space-y-6 p-6">
    <h1 class="text-2xl font-semibold">{{ t('app.name') }}</h1>
    <p v-if="loading">{{ t('common.loading') }}</p>
    <p v-else-if="errorMessage" role="alert" class="text-red-600">{{ errorMessage }}</p>
    <section v-else-if="current">
      <h2 class="text-lg font-medium">{{ current.name }}</h2>
      <p class="text-gray-600">{{ t(`roles.${current.role}`) }} · {{ current.baseCurrency }}</p>
    </section>
    <UiButton @click="handleSignOut">{{ t('auth.signOut') }}</UiButton>
  </main>
</template>
