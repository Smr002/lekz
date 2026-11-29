<script setup lang="ts">
defineProps<{ month: string }>()
const emit = defineEmits<{ previous: []; next: [] }>()
const { monthLabel } = useFormat()
const { t } = useI18n()
</script>

<template>
  <div class="panel flex items-center justify-between gap-2 p-1.5">
    <button type="button" class="action-link min-w-11 bg-tint" :aria-label="t('common.previous')" @click="emit('previous')">
      <span aria-hidden="true" class="text-2xl leading-none">‹</span>
    </button>
    <p class="text-center text-base font-bold capitalize" aria-live="polite">{{ monthLabel(month) }}</p>
    <button type="button" class="action-link min-w-11 bg-tint" :aria-label="t('common.next')" @click="emit('next')">
      <span aria-hidden="true" class="text-2xl leading-none">›</span>
    </button>
  </div>
</template>
