<script setup lang="ts">
defineProps<{ ratio: number; tone?: 'accent' | 'warning' | 'danger' }>()
</script>

<template>
  <div class="h-2 overflow-hidden rounded-full bg-separator" role="presentation">
    <div
      class="h-full rounded-full"
      :class="{ 'bg-accent': !tone || tone === 'accent', 'bg-warning': tone === 'warning', 'bg-danger': tone === 'danger' }"
      :style="{ width: `${Math.round(ratio * 100)}%` }"
    />
  </div>
</template>
