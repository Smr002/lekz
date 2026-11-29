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
  <div v-if="state.rejected > 0 || state.failed || pending > 0" class="flex flex-wrap gap-2 text-sm">
    <button v-if="state.rejected > 0" type="button" class="min-h-11 rounded-xl border border-danger/20 bg-danger/10 px-3 py-2 text-danger" @click="dismissRejected">
      {{ t('sync.rejected', { count: state.rejected }) }}
    </button>
    <button v-if="state.failed || pending > 0" type="button" class="action-link bg-tint" @click="syncNow">
      {{ state.failed ? t('sync.offline') : t('sync.waiting') }}
      <template v-if="pending > 0"> · {{ t('sync.pendingCount', { count: pending }) }}</template>
    </button>
  </div>
</template>
