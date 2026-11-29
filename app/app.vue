<script setup lang="ts">
const { locale } = useI18n()

useHead(() => ({ htmlAttrs: { lang: locale.value } }))
</script>

<template>
  <NuxtPwaManifest />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
