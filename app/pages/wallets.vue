<script setup lang="ts">
const { t } = useI18n()
const wallets = useWallets()
const form = useWalletForm()
const formKey = ref(0)

const canCreate = computed(() => wallets.canCreateShared.value || wallets.canCreatePrivate.value)

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <IosPage :title="t('wallets.title')">
    <p v-if="wallets.errorMessage.value" role="alert" class="text-danger">{{ wallets.errorMessage.value }}</p>
    <WalletList
      :wallets="wallets.activeWallets.value"
      :can-manage="wallets.canManage"
      @rename="(id, name) => wallets.update(id, { name })"
      @archive="(id) => wallets.update(id, { archived: true })"
    />
    <WalletList
      :title="t('wallets.archived')"
      :wallets="wallets.archivedWallets.value"
      :can-manage="wallets.canManage"
      @rename="(id, name) => wallets.update(id, { name })"
      @unarchive="(id) => wallets.update(id, { archived: false })"
    />
    <section v-if="canCreate" class="space-y-3">
      <h2 class="px-1 text-[13px] uppercase tracking-wide text-secondary">{{ t('wallets.add') }}</h2>
      <WalletForm
        :key="formKey"
        :pending="form.pending.value"
        :form-error="form.errorMessage.value"
        :field-errors="form.fieldErrors.value"
        :can-create-shared="wallets.canCreateShared.value"
        :can-create-private="wallets.canCreatePrivate.value"
        @submit="handleSubmit"
      />
    </section>
  </IosPage>
</template>
