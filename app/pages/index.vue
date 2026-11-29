<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <main class="mx-auto max-w-md p-6">
    <h1 class="text-2xl font-semibold">{{ t('app.name') }}</h1>
    <p class="mt-2 text-gray-600">{{ t('app.tagline') }}</p>
  </main>
</template>
