<script setup lang="ts">
import type { LocalTransaction } from '~/db/lekz-db'

defineProps<{ days: { date: string; rows: LocalTransaction[] }[] }>()
const emit = defineEmits<{ select: [transaction: LocalTransaction] }>()
const { dayLabel } = useFormat()
</script>

<template>
  <div class="space-y-5">
    <IosGroup v-for="day in days" :key="day.date" :title="dayLabel(day.date)">
      <button v-for="row in day.rows" :key="row.id" type="button" class="block w-full text-left active:bg-separator" @click="emit('select', row)">
        <TransactionRow :transaction="row" />
      </button>
    </IosGroup>
  </div>
</template>
