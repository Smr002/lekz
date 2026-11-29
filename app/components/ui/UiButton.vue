<script setup lang="ts">
withDefaults(defineProps<{ type?: 'button' | 'submit'; loading?: boolean }>(), {
  type: 'button',
  loading: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="loading"
    class="w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
  >
    <slot />
  </button>
</template>
