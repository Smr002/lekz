<script setup lang="ts">
import { CATEGORY_KINDS } from '#shared/constants/categories'
import type { CategoryFormValues } from '~/composables/useCategoryForm'

defineProps<{ pending: boolean; formError: string | null; nameError: string | null }>()
const emit = defineEmits<{ submit: [values: CategoryFormValues] }>()

const { t } = useI18n()
const name = ref('')
const kind = ref<CategoryFormValues['kind']>(CATEGORY_KINDS[0])

const kindOptions = computed(() => CATEGORY_KINDS.map((value) => ({ value, label: t(`categories.kinds.${value}`) })))
</script>

<template>
  <form class="space-y-4" novalidate @submit.prevent="emit('submit', { name, kind })">
    <UiTextField v-model="name" :label="t('categories.fields.name')" :error="nameError ?? undefined" />
    <UiSelect v-model="kind" :label="t('categories.fields.kind')" :options="kindOptions" />
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('categories.add') }}</UiButton>
  </form>
</template>
