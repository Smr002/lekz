<script setup lang="ts">
import type { BudgetProgress } from '#shared/reports/budgets'

const props = defineProps<{ progress: BudgetProgress; canManage: boolean }>()
const emit = defineEmits<{ edit: [] }>()

const { t } = useI18n()
const { money } = useFormat()
const { categoryById } = useReferenceData()
const tone = computed(() => ({ ok: 'accent', warning: 'warning', over: 'danger' }) as const)
const remaining = computed(() =>
  props.progress.remainingMinor >= 0
    ? t('budgets.left', { amount: money(props.progress.remainingMinor, props.progress.currency) })
    : t('budgets.over', { amount: money(-props.progress.remainingMinor, props.progress.currency) }),
)
</script>

<template>
  <component :is="canManage ? 'button' : 'div'" type="button" class="block w-full space-y-1.5 px-4 py-2.5 text-left" @click="canManage && emit('edit')">
    <div class="flex justify-between text-[17px]">
      <span class="truncate">{{ categoryById.get(progress.categoryId)?.name }}</span>
      <span class="tabular-nums">{{ money(progress.spentMinor, progress.currency) }} / {{ money(progress.budgetMinor, progress.currency) }}</span>
    </div>
    <ProgressBar :ratio="progress.ratio" :tone="tone[progress.status]" />
    <p class="text-[13px]" :class="progress.status === 'over' ? 'text-danger' : 'text-secondary'">{{ remaining }}</p>
  </component>
</template>
