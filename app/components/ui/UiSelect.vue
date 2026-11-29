<script setup lang="ts" generic="Value extends string">
defineProps<{ label: string; options: readonly { value: Value; label: string }[] }>()

const model = defineModel<Value>({ required: true })
</script>

<template>
  <label class="block">
    <span class="mb-1 block px-1 text-[13px] text-secondary">{{ label }}</span>
    <select v-model="model" class="min-h-[44px] w-full rounded-xl bg-surface px-4 py-2.5 text-[17px] outline-none">
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
  </label>
</template>
