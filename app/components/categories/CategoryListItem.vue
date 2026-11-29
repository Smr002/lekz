<script setup lang="ts">
import type { CategoryDto } from '#shared/types/category'

const props = defineProps<{ category: CategoryDto; canManage: boolean }>()
const emit = defineEmits<{ rename: [name: string]; remove: [] }>()

const { t } = useI18n()
const isEditing = ref(false)
const isConfirmingDelete = ref(false)
const draftName = ref(props.category.name)

function saveName(): void {
  emit('rename', draftName.value)
  isEditing.value = false
}
</script>

<template>
  <div class="flex min-h-[44px] items-center justify-between gap-3 px-4 py-2">
    <form v-if="isEditing" class="flex min-w-0 flex-1 gap-3" @submit.prevent="saveName">
      <input v-model="draftName" class="min-w-0 flex-1 bg-transparent text-[17px] outline-none" :aria-label="t('categories.fields.name')">
      <button type="submit" class="text-[17px] font-semibold text-accent">{{ t('common.save') }}</button>
    </form>
    <p v-else class="truncate text-[17px]">{{ category.name }}</p>
    <div v-if="canManage && !isEditing" class="flex shrink-0 gap-4 text-[15px]">
      <button type="button" class="text-accent" @click="isEditing = true">{{ t('common.rename') }}</button>
      <button v-if="!isConfirmingDelete" type="button" class="text-secondary" @click="isConfirmingDelete = true">{{ t('common.delete') }}</button>
      <button v-else type="button" class="font-semibold text-danger" @click="emit('remove')">{{ t('common.confirm') }}</button>
    </div>
  </div>
</template>
