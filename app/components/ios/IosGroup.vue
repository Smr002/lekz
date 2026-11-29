<script setup lang="ts">
defineProps<{ title?: string; footer?: string }>()
</script>

<template>
  <section>
    <h2 v-if="title" class="px-4 pb-1.5 text-[13px] uppercase tracking-wide text-secondary">{{ title }}</h2>
    <div class="divide-y divide-separator overflow-hidden rounded-xl bg-surface">
      <slot />
    </div>
    <p v-if="footer" class="px-4 pt-1.5 text-[13px] text-secondary">{{ footer }}</p>
  </section>
</template>
