<script setup lang="ts">
import type { CategoryDto } from '#shared/types/category'

defineProps<{ title: string; categories: CategoryDto[]; canManage: boolean }>()
const emit = defineEmits<{ rename: [categoryId: string, name: string]; remove: [categoryId: string] }>()
</script>

<template>
  <section class="space-y-2">
    <h2 class="text-lg font-medium">{{ title }}</h2>
    <ul class="space-y-2">
      <CategoryListItem
        v-for="category in categories"
        :key="category.id"
        :category="category"
        :can-manage="canManage"
        @rename="(name) => emit('rename', category.id, name)"
        @remove="emit('remove', category.id)"
      />
    </ul>
  </section>
</template>
