<script setup lang="ts">
defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  autocomplete?: string
  error?: string
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="block">
    <span class="mb-1 block text-sm font-medium">{{ label }}</span>
    <input
      v-model="model"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :aria-invalid="error ? 'true' : undefined"
      class="w-full rounded-lg border border-gray-300 px-3 py-2"
    >
    <span v-if="error" class="mt-1 block text-sm text-red-600">{{ error }}</span>
  </label>
</template>
