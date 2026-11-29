<script setup lang="ts">
const { t } = useI18n()
const inputId = useId()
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
  <form v-if="entry.canCreate.value" class="panel space-y-3 p-4 sm:p-5" @submit.prevent="entry.save()">
    <label :for="inputId" class="flex items-center gap-2.5 text-base font-bold">
      <span class="grid size-8 place-items-center rounded-xl bg-tint text-xl leading-none text-accent" aria-hidden="true">+</span>
      {{ t('transactions.quickEntry') }}
    </label>
    <input
      :id="inputId"
      v-model="text"
      type="text"
      enterkeyhint="done"
      autocapitalize="none"
      :placeholder="t('transactions.placeholder')"
      class="field min-h-13 bg-canvas"
    >
    <template v-if="text.trim() !== ''">
      <QuickEntryPreview
        :amount-text="amountText"
        :category-name="entry.category.value?.name ?? null"
        :date-text="shortDate(parsed.occurredOn)"
        :wallet-name="wallet?.name ?? null"
        :problem="problem"
      />
      <div class="grid gap-3 min-[400px]:grid-cols-2">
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
