<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <main class="mx-auto max-w-lg space-y-6 px-4 pb-8 pt-[calc(env(safe-area-inset-top)+1rem)]">
    <header class="flex items-end justify-between gap-3">
      <h1 class="text-[2rem] font-bold leading-tight tracking-tight">{{ title }}</h1>
      <slot name="action" />
    </header>
    <slot />
  </main>
</template>
