<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const tabs = [
  { to: ROUTES.home, labelKey: 'nav.home', icon: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10' },
  { to: ROUTES.transactions, labelKey: 'nav.transactions', icon: 'M4 6h16M4 12h16M4 18h10' },
  { to: ROUTES.reports, labelKey: 'nav.reports', icon: 'M5 20V11M12 20V4M19 20v-6' },
  { to: ROUTES.more, labelKey: 'nav.more', icon: 'M5 12h.01M12 12h.01M19 12h.01' },
] as const
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-separator bg-surface/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
  >
    <ul class="mx-auto flex max-w-lg">
      <li v-for="tab in tabs" :key="tab.to" class="flex-1">
        <NuxtLink
          :to="tab.to"
          class="flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-secondary"
          active-class="!text-accent"
        >
          <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path :d="tab.icon" />
          </svg>
          {{ t(tab.labelKey) }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
