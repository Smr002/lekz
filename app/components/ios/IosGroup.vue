<script setup lang="ts">
defineProps<{ title?: string; footer?: string }>()
</script>

<template>
  <section class="min-w-0 space-y-2">
    <h2 v-if="title" class="section-title">{{ title }}</h2>
    <div class="panel divide-y divide-separator overflow-hidden">
      <slot />
    </div>
    <p v-if="footer" class="px-1 text-sm text-secondary">{{ footer }}</p>
  </section>
</template>
