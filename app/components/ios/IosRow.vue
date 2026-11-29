<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; value?: string; valueClass?: string }>()
</script>

<template>
  <div class="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5 sm:px-4">
    <div v-if="$slots.leading" class="shrink-0"><slot name="leading" /></div>
    <div class="min-w-0 flex-1">
      <p class="text-[15px] leading-snug font-semibold break-words">{{ title }}</p>
      <p v-if="subtitle" class="mt-0.5 text-[13px] leading-snug break-words text-secondary">{{ subtitle }}</p>
    </div>
    <p v-if="value" class="text-sm font-semibold tabular-nums" :class="valueClass">{{ value }}</p>
    <div v-if="$slots.trailing" class="flex flex-wrap items-center gap-x-2"><slot name="trailing" /></div>
  </div>
</template>
