<script setup lang="ts">
import type { EntryProblem } from '~/composables/useQuickEntry'

defineProps<{ amountText: string | null; categoryName: string | null; dateText: string; walletName: string | null; problem: EntryProblem }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex flex-wrap gap-2 text-[13px]">
    <span class="rounded-full bg-surface px-3 py-1 font-semibold">{{ amountText ?? '—' }}</span>
    <span class="rounded-full bg-surface px-3 py-1">{{ categoryName ?? t('transactions.uncategorized') }}</span>
    <span class="rounded-full bg-surface px-3 py-1">{{ dateText }}</span>
    <span class="rounded-full bg-surface px-3 py-1">{{ walletName ?? '—' }}</span>
    <p v-if="problem" role="alert" class="w-full text-danger">{{ t(`transactions.problem.${problem}`) }}</p>
  </div>
</template>
