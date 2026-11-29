<script setup lang="ts">
import type { WalletDto } from '#shared/types/wallet'

const props = defineProps<{ wallet: WalletDto; canManage: boolean }>()
const emit = defineEmits<{ rename: [name: string]; archive: []; unarchive: [] }>()

const { t } = useI18n()
const { money } = useFormat()
const isEditing = ref(false)
const draftName = ref(props.wallet.name)

function saveName(): void {
  emit('rename', draftName.value)
  isEditing.value = false
}
</script>

<template>
  <div>
    <form v-if="isEditing" class="flex min-h-[44px] items-center gap-3 px-4 py-2" @submit.prevent="saveName">
      <input v-model="draftName" class="min-w-0 flex-1 bg-transparent text-[17px] outline-none" :aria-label="t('wallets.fields.name')">
      <button type="submit" class="text-[17px] font-semibold text-accent">{{ t('common.save') }}</button>
    </form>
    <IosRow
      v-else
      :title="wallet.name"
      :subtitle="wallet.isShared ? t('wallets.shared') : t('wallets.private')"
      :value="money(wallet.openingBalanceMinor, wallet.currency)"
    />
    <div v-if="canManage && !isEditing" class="flex gap-5 px-4 pb-2 text-[15px]">
      <button type="button" class="text-accent" @click="isEditing = true">{{ t('common.rename') }}</button>
      <button v-if="wallet.archivedAt === null" type="button" class="text-secondary" @click="emit('archive')">{{ t('wallets.archive') }}</button>
      <button v-else type="button" class="text-secondary" @click="emit('unarchive')">{{ t('wallets.unarchive') }}</button>
    </div>
  </div>
</template>
