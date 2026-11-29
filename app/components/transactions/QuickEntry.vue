<script setup lang="ts">

const { t } = useI18n()
const { money, shortDate } = useFormat()
const entry = useQuickEntry()
const { text, isPrivate, categoryChoice, walletChoice, parsed, wallet, categories, canSave, problem } = entry

const amountText = computed(() =>
  parsed.value.amountMinor !== null && wallet.value ? money(parsed.value.amountMinor, wallet.value.currency) : null,
)
const categoryOptions = computed(() => [
  { value: '', label: t('transactions.autoCategory') },
  ...categories.value.filter((category) => category.kind === entry.type.value).map((category) => ({ value: category.id, label: category.name })),
])
const walletOptions = computed(() => entry.activeWallets.value.map((candidate) => ({ value: candidate.id, label: candidate.name })))
const categoryModel = computed({
  get: () => categoryChoice.value ?? '',
  set: (value: string) => (categoryChoice.value = value === '' ? undefined : value),
})
const walletModel = computed({
  get: () => walletChoice.value ?? wallet.value?.id ?? '',
  set: (value: string) => (walletChoice.value = value),
})
const canMakePrivate = computed(() => wallet.value?.isShared === true)

</script>

<template>
  <form v-if="entry.canCreate.value" class="space-y-3" @submit.prevent="entry.save()">
    <input
      v-model="text"
      type="text"
      enterkeyhint="done"
      autocapitalize="none"
      :placeholder="t('transactions.placeholder')"
      :aria-label="t('transactions.placeholder')"
      class="min-h-[52px] w-full rounded-xl bg-surface px-4 text-[19px] outline-none"
    >
    <template v-if="text.trim() !== ''">
      <QuickEntryPreview
        :amount-text="amountText"
        :category-name="entry.category.value?.name ?? null"
        :date-text="shortDate(parsed.occurredOn)"
        :wallet-name="wallet?.name ?? null"
        :problem="problem"
      />
      <div class="grid grid-cols-2 gap-3">
        <UiSelect v-model="categoryModel" :label="t('transactions.category')" :options="categoryOptions" />
        <UiSelect v-model="walletModel" :label="t('transactions.wallet')" :options="walletOptions" />
      </div>
      <label v-if="canMakePrivate" class="flex items-center gap-2 px-1 text-[15px]">
        <input v-model="isPrivate" type="checkbox" class="h-5 w-5">
        {{ t('transactions.makePrivate') }}
      </label>
      <UiButton type="submit" :disabled="!canSave">{{ t('transactions.save') }}</UiButton>
    </template>
  </form>
</template>
