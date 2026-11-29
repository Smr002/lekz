<script setup lang="ts">
defineProps<{ month: string }>()
const emit = defineEmits<{ previous: []; next: [] }>()
const { monthLabel } = useFormat()
const { t } = useI18n()
</script>

<template>
  <div class="flex items-center justify-between rounded-xl bg-surface px-2">
    <button type="button" class="min-h-11 min-w-11 text-[20px] text-accent" :aria-label="t('common.previous')" @click="emit('previous')">‹</button>
    <p class="text-[17px] font-semibold capitalize">{{ monthLabel(month) }}</p>
    <button type="button" class="min-h-11 min-w-11 text-[20px] text-accent" :aria-label="t('common.next')" @click="emit('next')">›</button>
  </div>
</template>
