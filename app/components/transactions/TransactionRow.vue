<script setup lang="ts">
import type { LocalTransaction } from '~/db/lekz-db'

const props = defineProps<{ transaction: LocalTransaction }>()
const { t } = useI18n()
const { money } = useFormat()
const { walletById, categoryById } = useReferenceData()

const wallet = computed(() => walletById.value.get(props.transaction.walletId))
const category = computed(() => categoryById.value.get(props.transaction.categoryId ?? ''))
const isIncome = computed(() => props.transaction.type === 'income')
const title = computed(() => category.value?.name ?? props.transaction.note ?? t('transactions.uncategorized'))
const subtitle = computed(() =>
  [props.transaction.note !== title.value ? props.transaction.note : null, wallet.value?.name].filter(Boolean).join(' · '),
)
const amount = computed(() => {
  if (!wallet.value) return ''
  return `${isIncome.value ? '+' : '−'}${money(props.transaction.amountMinor, wallet.value.currency)}`
})
</script>

<template>
  <IosRow :title="title" :subtitle="subtitle" :value="amount" :value-class="isIncome ? 'text-success' : ''">
    <template #leading>
      <span
        class="grid size-9 place-items-center rounded-xl text-lg"
        :class="isIncome ? 'bg-tint text-success' : 'bg-danger/10 text-danger'"
        aria-hidden="true"
      >{{ isIncome ? '↗' : '↘' }}</span>
    </template>
    <template v-if="transaction.dirty || transaction.isPrivate" #trailing>
      <span v-if="transaction.dirty" role="img" class="text-xs text-secondary" :aria-label="t('sync.pending')">●</span>
      <svg v-if="transaction.isPrivate" role="img" :aria-label="t('transactions.private')" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" class="size-4 text-secondary">
        <rect x="4.5" y="8.5" width="11" height="8" rx="2" />
        <path d="M7 8.5v-2a3 3 0 0 1 6 0v2" />
      </svg>
    </template>
  </IosRow>
</template>
