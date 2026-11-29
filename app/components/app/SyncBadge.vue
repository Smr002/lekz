<script setup lang="ts">
import { transactionRepository } from '~/db/repositories/transactions.repository'

const { t } = useI18n()
const { currentId } = storeToRefs(useHouseholdStore())
const { state, syncNow, dismissRejected } = useSync()
const { data: pending } = useLiveQuery(
  () => currentId.value,
  async (id) => (id ? (await transactionRepository.listDirty(id)).length : 0),
  0,
)
</script>

<template>
  <div class="space-y-1 text-center text-[13px]">
    <button v-if="state.rejected > 0" type="button" class="w-full rounded-lg bg-danger/15 px-3 py-2 text-danger" @click="dismissRejected">
      {{ t('sync.rejected', { count: state.rejected }) }}
    </button>
    <button v-if="state.failed || pending > 0" type="button" class="text-secondary" @click="syncNow">
      {{ state.failed ? t('sync.offline') : t('sync.waiting') }}
      <template v-if="pending > 0"> · {{ t('sync.pendingCount', { count: pending }) }}</template>
    </button>
  </div>
</template>
