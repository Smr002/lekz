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
    class="min-h-[50px] w-full rounded-xl px-4 text-[17px] font-semibold active:opacity-70 disabled:opacity-50"
    :class="{
      'bg-accent text-white': variant === 'primary',
      'bg-surface text-accent': variant === 'plain',
      'bg-surface text-danger': variant === 'danger',
    }"
  >
    <slot />
  </button>
</template>
