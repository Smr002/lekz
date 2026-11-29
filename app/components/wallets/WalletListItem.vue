<script setup lang="ts">
import { formatMinor } from '#shared/money/format-amount'
import type { WalletDto } from '#shared/types/wallet'

const props = defineProps<{ wallet: WalletDto; canManage: boolean }>()
const emit = defineEmits<{ rename: [name: string]; archive: []; unarchive: [] }>()

const { t, locale } = useI18n()
const isEditing = ref(false)
const draftName = ref(props.wallet.name)

function saveName(): void {
  emit('rename', draftName.value)
  isEditing.value = false
}
</script>

<template>
  <li class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
    <div class="min-w-0">
      <form v-if="isEditing" class="flex gap-2" @submit.prevent="saveName">
        <input v-model="draftName" class="min-w-0 rounded border border-gray-300 px-2 py-1" :aria-label="t('wallets.fields.name')">
        <button type="submit" class="text-sm font-medium text-emerald-700">{{ t('common.save') }}</button>
      </form>
      <template v-else>
        <p class="truncate font-medium">{{ wallet.name }}</p>
        <p class="text-sm text-gray-600">
          {{ formatMinor(wallet.openingBalanceMinor, wallet.currency, locale) }}
          · {{ wallet.isShared ? t('wallets.shared') : t('wallets.private') }}
        </p>
      </template>
    </div>
    <div v-if="canManage && !isEditing" class="flex shrink-0 gap-3 text-sm">
      <button type="button" class="text-emerald-700" @click="isEditing = true">{{ t('common.rename') }}</button>
      <button v-if="wallet.archivedAt === null" type="button" class="text-gray-600" @click="emit('archive')">
        {{ t('wallets.archive') }}
      </button>
      <button v-else type="button" class="text-gray-600" @click="emit('unarchive')">{{ t('wallets.unarchive') }}</button>
    </div>
  </li>
</template>
