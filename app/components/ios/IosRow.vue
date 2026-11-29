<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; value?: string; valueClass?: string }>()
</script>

<template>
  <div class="flex min-h-[44px] items-center gap-3 px-4 py-2">
    <div v-if="$slots.leading" class="shrink-0"><slot name="leading" /></div>
    <div class="min-w-0 flex-1">
      <p class="truncate text-[17px]">{{ title }}</p>
      <p v-if="subtitle" class="truncate text-[13px] text-secondary">{{ subtitle }}</p>
    </div>
    <p v-if="value" class="shrink-0 text-[17px] tabular-nums" :class="valueClass">{{ value }}</p>
    <div v-if="$slots.trailing" class="shrink-0"><slot name="trailing" /></div>
  </div>
</template>
