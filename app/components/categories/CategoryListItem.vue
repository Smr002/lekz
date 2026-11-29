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
  <li class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
    <form v-if="isEditing" class="flex min-w-0 gap-2" @submit.prevent="saveName">
      <input v-model="draftName" class="min-w-0 rounded border border-gray-300 px-2 py-1" :aria-label="t('categories.fields.name')">
      <button type="submit" class="text-sm font-medium text-emerald-700">{{ t('common.save') }}</button>
    </form>
    <p v-else class="truncate">{{ category.name }}</p>
    <div v-if="canManage && !isEditing" class="flex shrink-0 gap-3 text-sm">
      <button type="button" class="text-emerald-700" @click="isEditing = true">{{ t('common.rename') }}</button>
      <button v-if="!isConfirmingDelete" type="button" class="text-gray-600" @click="isConfirmingDelete = true">
        {{ t('common.delete') }}
      </button>
      <button v-else type="button" class="font-medium text-red-600" @click="emit('remove')">{{ t('common.confirm') }}</button>
    </div>
  </li>
</template>
