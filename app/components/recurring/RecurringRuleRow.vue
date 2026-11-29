<script setup lang="ts">
import type { RecurringRuleDto } from '#shared/types/recurring'

const props = defineProps<{ rule: RecurringRuleDto; canDelete: boolean }>()
const emit = defineEmits<{ remove: [] }>()

const { t } = useI18n()
const { money, shortDate } = useFormat()
const { walletById, categoryById } = useReferenceData()
const isConfirming = ref(false)

const wallet = computed(() => walletById.value.get(props.rule.walletId))
const title = computed(() => categoryById.value.get(props.rule.categoryId ?? '')?.name ?? props.rule.note ?? t('transactions.uncategorized'))
const next = computed(() => (props.rule.nextRunOn ? t('recurring.next', { date: shortDate(props.rule.nextRunOn) }) : t('recurring.finished')))
const amount = computed(() => (wallet.value ? money(props.rule.amountMinor, wallet.value.currency) : ''))
</script>

<template>
  <div>
    <IosRow :title="title" :subtitle="`${t(`recurring.frequencies.${rule.frequency}`)} · ${next}`" :value="amount" :value-class="rule.type === 'income' ? 'text-success' : ''" />
    <div v-if="canDelete" class="px-4 pb-2 text-[15px]">
      <button v-if="!isConfirming" type="button" class="text-danger" @click="isConfirming = true">{{ t('common.delete') }}</button>
      <button v-else type="button" class="font-semibold text-danger" @click="emit('remove')">{{ t('common.confirm') }}</button>
    </div>
  </div>
</template>
