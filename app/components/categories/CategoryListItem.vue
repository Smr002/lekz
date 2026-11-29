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
  <div class="flex min-h-14 flex-wrap items-center justify-between gap-x-3 px-4 py-2">
    <form v-if="isEditing" class="flex min-w-0 flex-1 gap-3" @submit.prevent="saveName">
      <input v-model="draftName" class="field flex-1" :aria-label="t('categories.fields.name')">
      <button type="submit" class="action-link">{{ t('common.save') }}</button>
    </form>
    <p v-else class="min-w-0 text-[15px] font-semibold wrap-anywhere">{{ category.name }}</p>
    <div v-if="canManage && !isEditing" class="-mx-3 flex flex-wrap gap-x-1">
      <button type="button" class="action-link" @click="isEditing = true">{{ t('common.rename') }}</button>
      <button v-if="!isConfirmingDelete" type="button" class="action-link text-secondary" @click="isConfirmingDelete = true">{{ t('common.delete') }}</button>
      <button v-else type="button" class="action-link text-danger" @click="emit('remove')">{{ t('common.confirm') }}</button>
    </div>
  </div>
</template>
