<script setup lang="ts">
import type { WalletDto } from '#shared/types/wallet'

defineProps<{ wallets: WalletDto[]; canManage: (wallet: WalletDto) => boolean }>()
const emit = defineEmits<{
  rename: [walletId: string, name: string]
  archive: [walletId: string]
  unarchive: [walletId: string]
}>()
</script>

<template>
  <ul class="space-y-2">
    <WalletListItem
      v-for="wallet in wallets"
      :key="wallet.id"
      :wallet="wallet"
      :can-manage="canManage(wallet)"
      @rename="(name) => emit('rename', wallet.id, name)"
      @archive="emit('archive', wallet.id)"
      @unarchive="emit('unarchive', wallet.id)"
    />
  </ul>
</template>
