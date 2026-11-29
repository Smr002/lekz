<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

defineProps<{ title: string; wide?: boolean; fromMore?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <main
    class="mx-auto w-full space-y-6 pr-[max(1rem,env(safe-area-inset-right))] pb-8 pl-[max(1rem,env(safe-area-inset-left))] pt-[calc(env(safe-area-inset-top)+1.5rem)] sm:px-8 sm:pt-10"
    :class="wide ? 'max-w-6xl' : 'max-w-3xl'"
  >
    <header class="space-y-1">
      <NuxtLink v-if="fromMore" :to="ROUTES.more" class="action-link -ml-2 w-fit">
        <span aria-hidden="true" class="text-xl leading-none">‹</span>
        {{ t('nav.more') }}
      </NuxtLink>
      <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h1 class="min-w-0 text-[clamp(2rem,6vw,3.25rem)] leading-[1.06] font-bold tracking-[-0.055em] break-words">{{ title }}</h1>
        <slot name="action" />
      </div>
    </header>
    <slot />
  </main>
</template>
