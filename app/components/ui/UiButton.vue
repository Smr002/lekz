<script setup lang="ts">
withDefaults(
  defineProps<{ type?: 'button' | 'submit'; loading?: boolean; disabled?: boolean; variant?: 'primary' | 'plain' | 'danger' }>(),
  { type: 'button', loading: false, disabled: false, variant: 'primary' },
)
</script>

<template>
  <button
    :type="type"
    :disabled="loading || disabled"
    :aria-busy="loading || undefined"
    class="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-base font-semibold active:opacity-70 disabled:opacity-50"
    :class="{
      'border-transparent bg-accent text-on-accent hover:brightness-110': variant === 'primary',
      'border-separator bg-surface text-accent hover:bg-tint': variant === 'plain',
      'border-separator bg-surface text-danger hover:bg-danger/10': variant === 'danger',
    }"
  >
    <span v-if="loading" aria-hidden="true" class="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
    <slot />
  </button>
</template>
