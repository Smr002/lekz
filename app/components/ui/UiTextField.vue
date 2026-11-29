<script setup lang="ts">
defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  inputmode?: 'text' | 'decimal' | 'numeric'
  autocomplete?: string
  error?: string
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="block">
    <span class="mb-1 block px-1 text-[13px] text-secondary">{{ label }}</span>
    <input
      v-model="model"
      :type="type ?? 'text'"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :aria-invalid="error ? 'true' : undefined"
      class="min-h-[44px] w-full rounded-xl bg-surface px-4 py-2.5 text-[17px] outline-none"
    >
    <span v-if="error" class="mt-1 block px-1 text-[13px] text-danger">{{ error }}</span>
  </label>
</template>
