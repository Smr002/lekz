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
    <template #trailing>
      <span v-if="transaction.dirty" class="text-[12px] text-secondary" :aria-label="t('sync.pending')">●</span>
      <span v-else-if="transaction.isPrivate" class="text-[12px]" :aria-label="t('transactions.private')">🔒</span>
    </template>
  </IosRow>
</template>
