<script setup lang="ts">
defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  inputmode?: 'text' | 'decimal' | 'numeric'
  autocomplete?: string
  error?: string
}>()

const errorId = useId()
const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="block">
    <span class="field-label">{{ label }}</span>
    <input
      v-model="model"
      :type="type ?? 'text'"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? errorId : undefined"
      class="field"
    >
    <span v-if="error" :id="errorId" class="mt-1 block px-1 text-[13px] text-danger">{{ error }}</span>
  </label>
</template>
