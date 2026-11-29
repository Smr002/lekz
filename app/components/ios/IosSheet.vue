<script setup lang="ts">
defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-end bg-black/40" @click.self="emit('close')">
      <div
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        class="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-canvas px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3"
      >
        <header class="mb-4 flex items-center justify-between">
          <h2 class="text-[17px] font-semibold">{{ title }}</h2>
          <button type="button" class="text-[17px] text-accent" @click="emit('close')">{{ t('common.close') }}</button>
        </header>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
