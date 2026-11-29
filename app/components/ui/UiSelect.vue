<script setup lang="ts" generic="Value extends string">
defineProps<{ label: string; options: readonly { value: Value; label: string }[] }>()

const model = defineModel<Value>({ required: true })
</script>

<template>
  <label class="block">
    <span class="mb-1 block text-sm font-medium">{{ label }}</span>
    <select v-model="model" class="w-full rounded-lg border border-gray-300 px-3 py-2">
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
  </label>
</template>
