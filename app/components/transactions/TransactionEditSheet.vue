<script setup lang="ts">
import { CATEGORY_KINDS } from '#shared/constants/categories'
import { minorToInputText } from '#shared/money/format-amount'
import type { LocalTransaction } from '~/db/lekz-db'
import type { EditorField, EditorValues } from '~/composables/useTransactionEditor'

const props = defineProps<{
  transaction: LocalTransaction
  canEdit: boolean
  fieldErrors: Partial<Record<EditorField, string>>
}>()
const emit = defineEmits<{ save: [values: EditorValues]; remove: []; close: [] }>()

const { t } = useI18n()
const { categories } = useReferenceData()

const amount = ref(minorToInputText(props.transaction.amountMinor))
const type = ref<EditorValues['type']>(props.transaction.type)
const categoryId = ref(props.transaction.categoryId ?? '')
const note = ref(props.transaction.note ?? '')
const occurredOn = ref(props.transaction.occurredOn)
const isPrivate = ref(props.transaction.isPrivate)
const isConfirmingDelete = ref(false)

const typeOptions = CATEGORY_KINDS.map((value) => ({ value, label: t(`categories.kinds.${value}`) }))
const categoryOptions = computed(() => [
  { value: '', label: t('transactions.uncategorized') },
  ...categories.value.filter((category) => category.kind === type.value).map((category) => ({ value: category.id, label: category.name })),
])

watch(type, () => {
  if (!categoryOptions.value.some((option) => option.value === categoryId.value)) categoryId.value = ''
})

function submit(): void {
  emit('save', {
    amount: amount.value,
    type: type.value,
    categoryId: categoryId.value === '' ? null : categoryId.value,
    note: note.value,
    occurredOn: occurredOn.value,
    isPrivate: isPrivate.value,
  })
}
</script>

<template>
  <IosSheet :open="true" :title="t('transactions.edit')" @close="emit('close')">
    <form class="space-y-3" novalidate @submit.prevent="submit">
      <fieldset :disabled="!canEdit" class="space-y-3">
        <UiTextField v-model="amount" :label="t('transactions.amount')" inputmode="decimal" :error="fieldErrors.amount" />
        <UiSelect v-model="type" :label="t('transactions.type')" :options="typeOptions" />
        <UiSelect v-model="categoryId" :label="t('transactions.category')" :options="categoryOptions" />
        <UiTextField v-model="note" :label="t('transactions.note')" :error="fieldErrors.note" />
        <label class="block">
          <span class="mb-1 block px-1 text-[13px] text-secondary">{{ t('transactions.date') }}</span>
          <input v-model="occurredOn" type="date" class="min-h-11 w-full rounded-xl bg-surface px-4 py-2.5 text-[17px]">
        </label>
        <label v-if="!transaction.isPrivate" class="flex items-center gap-2 px-1 text-[15px]">
          <input v-model="isPrivate" type="checkbox" class="h-5 w-5" disabled>
          {{ t('transactions.makePrivate') }}
        </label>
      </fieldset>
      <template v-if="canEdit">
        <UiButton type="submit">{{ t('common.save') }}</UiButton>
        <UiButton v-if="!isConfirmingDelete" variant="danger" @click="isConfirmingDelete = true">{{ t('common.delete') }}</UiButton>
        <UiButton v-else variant="danger" @click="emit('remove')">{{ t('common.confirm') }}</UiButton>
      </template>
      <p v-else class="px-1 text-[13px] text-secondary">{{ t('transactions.readOnly') }}</p>
    </form>
  </IosSheet>
</template>
