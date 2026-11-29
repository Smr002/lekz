<script setup lang="ts">
import { localIsoDate } from '#shared/dates/month'
import { parseEntry } from '#shared/parser/parse-entry'

const { t } = useI18n()
const { money } = useFormat()
const inputId = useId()
const examples = ['kafe 300', 'market 12.50 EUR', '+rroga 80000']
const text = ref(examples[0] ?? '')
const memory = new Map<string, string>()
const preview = computed(() => parseEntry(text.value, { today: localIsoDate(new Date()), categories: [], memory }))
const amount = computed(() => preview.value.amountMinor === null
  ? null
  : money(preview.value.amountMinor, preview.value.currency ?? 'ALL'))
</script>

<template>
  <div class="landing-demo min-w-0 rounded-[2rem] border p-4 sm:p-6">
    <label :for="inputId" class="mb-3 block text-sm font-semibold">{{ t('landing.demo.label') }}</label>
    <input
      :id="inputId"
      v-model="text"
      type="text"
      maxlength="100"
      class="landing-demo-input block min-h-13 w-full min-w-0 rounded-2xl border px-4 font-medium"
      autocomplete="off"
      :placeholder="examples[0]"
    >
    <div class="mt-3 flex flex-wrap gap-2">
      <button
        v-for="example in examples"
        :key="example"
        type="button"
        class="landing-example min-h-11 rounded-full border px-3 text-sm font-semibold"
        @click="text = example"
      >{{ example }}</button>
    </div>
    <div aria-live="polite" class="landing-demo-result mt-5 flex min-h-20 flex-wrap items-center gap-3 rounded-2xl border p-3.5">
      <template v-if="amount">
        <span class="landing-demo-symbol grid size-10 shrink-0 place-items-center rounded-xl text-xl" aria-hidden="true">{{ preview.type === 'income' ? '↗' : '↘' }}</span>
        <div class="min-w-0 flex-1">
          <p class="font-bold wrap-anywhere">{{ preview.note || t(`categories.kinds.${preview.type}`) }}</p>
          <p class="text-sm text-secondary">{{ t(`categories.kinds.${preview.type}`) }}</p>
        </div>
        <p class="font-bold tabular-nums">{{ amount }}</p>
      </template>
      <p v-else class="text-sm text-secondary">{{ t('landing.demo.hint') }}</p>
    </div>
    <p class="mt-3 text-sm text-secondary">{{ t('landing.demo.sample') }}</p>
  </div>
</template>
