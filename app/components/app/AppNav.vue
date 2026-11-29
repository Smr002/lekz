<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const links = [
  { to: ROUTES.home, labelKey: 'nav.home' },
  { to: ROUTES.wallets, labelKey: 'nav.wallets' },
  { to: ROUTES.categories, labelKey: 'nav.categories' },
] as const
</script>

<template>
  <nav class="border-b border-gray-200">
    <ul class="mx-auto flex max-w-md justify-around p-3 text-sm font-medium">
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to" active-class="text-emerald-700" class="text-gray-700">{{ t(link.labelKey) }}</NuxtLink>
      </li>
    </ul>
  </nav>
</template>
