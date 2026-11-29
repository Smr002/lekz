<script setup lang="ts">
import type { Currency } from "#shared/constants/currencies";
import type { MonthTrendPoint } from "#shared/reports/trend";

const props = defineProps<{ currency: Currency; points: MonthTrendPoint[] }>();
const { t } = useI18n();
const { monthShort } = useFormat();
const { money } = useFormat();

const peak = computed(() =>
  Math.max(
    1,
    ...props.points.flatMap((point) => [point.incomeMinor, point.expenseMinor]),
  ),
);
const heightOf = (amountMinor: number) =>
  `${(amountMinor / peak.value) * 100}%`;
</script>

<template>
  <IosGroup :title="`${t('reports.trend')} · ${currency}`">
    <div class="space-y-4 p-4">
      <ul
        class="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-secondary"
        aria-hidden="true"
      >
        <li class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-success" />{{
            t("reports.income")
          }}
        </li>
        <li class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-danger" />{{
            t("reports.expense")
          }}
        </li>
      </ul>
      <ul class="flex h-36 items-end gap-2">
        <li
          v-for="point in points"
          :key="point.month"
          class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
        >
          <div
            class="flex h-full w-full items-end justify-center gap-1 border-b border-separator"
            aria-hidden="true"
          >
            <div
              class="w-1/2 max-w-5 rounded-t bg-success"
              :style="{ height: heightOf(point.incomeMinor) }"
              :title="money(point.incomeMinor, currency)"
            />
            <div
              class="w-1/2 max-w-5 rounded-t bg-danger"
              :style="{ height: heightOf(point.expenseMinor) }"
              :title="money(point.expenseMinor, currency)"
            />
          </div>
          <span class="max-w-full truncate text-xs capitalize text-secondary">{{
            monthShort(point.month)
          }}</span>
          <span class="sr-only"
            >{{ t("reports.income") }}
            {{ money(point.incomeMinor, currency) }} ·
            {{ t("reports.expense") }}
            {{ money(point.expenseMinor, currency) }}</span
          >
        </li>
      </ul>
    </div>
  </IosGroup>
</template>
