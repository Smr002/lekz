<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const route = useRoute()
const tabs = [
  { to: ROUTES.home, labelKey: 'nav.home', icon: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10' },
  { to: ROUTES.transactions, labelKey: 'nav.transactions', compactLabelKey: 'nav.transactionsShort', icon: 'M4 6h16M4 12h16M4 18h10' },
  { to: ROUTES.reports, labelKey: 'nav.reports', icon: 'M5 20V11M12 20V4M19 20v-6' },
  { to: ROUTES.more, labelKey: 'nav.more', icon: 'M5 12h.01M12 12h.01M19 12h.01' },
] as const
const primaryPaths: readonly string[] = tabs.map(({ to }) => to)

function isSelected(to: string): boolean {
  return route.path === to || (to === ROUTES.more && !primaryPaths.includes(route.path))
}
</script>

<template>
  <nav
    :aria-label="t('nav.primary')"
    class="glass fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.625rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-40 mx-auto max-w-md rounded-[1.65rem] p-1.5 lg:inset-y-4 lg:right-auto lg:left-4 lg:flex lg:w-52 lg:flex-col lg:p-3"
  >
    <NuxtLink :to="ROUTES.home" class="mb-5 hidden items-center gap-3 rounded-xl p-2 lg:flex">
      <img src="/icon-192.png" width="36" height="36" alt="" class="brand-mark rounded-xl">
      <span class="text-xl font-bold tracking-tight">{{ t('app.name') }}</span>
    </NuxtLink>
    <ul class="grid grid-cols-4 gap-0.5 lg:grid-cols-1 lg:gap-1.5">
      <li v-for="tab in tabs" :key="tab.to" class="min-w-0">
        <NuxtLink
          :to="tab.to"
          :aria-label="t(tab.labelKey)"
          class="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[1.2rem] px-0.5 py-1 text-center text-[10px] leading-tight font-semibold break-words hover:bg-tint lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
          :class="isSelected(tab.to) ? 'bg-tint text-accent' : 'text-secondary'"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="tab.icon" />
          </svg>
          <span v-if="'compactLabelKey' in tab" class="lg:hidden">{{ t(tab.compactLabelKey) }}</span>
          <span class="min-w-0 max-w-full" :class="{ 'hidden lg:inline': 'compactLabelKey' in tab }">{{ t(tab.labelKey) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
