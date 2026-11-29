<script setup lang="ts">
const { t } = useI18n()
const wallets = useWallets()
const form = useWalletForm()
const formKey = ref(0)

onMounted(wallets.load)

const canCreate = computed(() => wallets.canCreateShared.value || wallets.canCreatePrivate.value)

async function handleSubmit(values: Parameters<typeof form.submit>[0]): Promise<void> {
  if (await form.submit(values)) formKey.value++
}
</script>

<template>
  <main class="mx-auto max-w-md space-y-6 p-6">
    <h1 class="text-2xl font-semibold">{{ t('wallets.title') }}</h1>
    <p v-if="wallets.errorMessage.value" role="alert" class="text-red-600">{{ wallets.errorMessage.value }}</p>
    <WalletList
      :wallets="wallets.activeWallets.value"
      :can-manage="wallets.canManage"
      @rename="(id, name) => wallets.update(id, { name })"
      @archive="(id) => wallets.update(id, { archived: true })"
    />
    <section v-if="wallets.archivedWallets.value.length > 0" class="space-y-2">
      <h2 class="text-lg font-medium">{{ t('wallets.archived') }}</h2>
      <WalletList
        :wallets="wallets.archivedWallets.value"
        :can-manage="wallets.canManage"
        @rename="(id, name) => wallets.update(id, { name })"
        @unarchive="(id) => wallets.update(id, { archived: false })"
      />
    </section>
    <section v-if="canCreate" class="space-y-3">
      <h2 class="text-lg font-medium">{{ t('wallets.add') }}</h2>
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
  </main>
</template>
