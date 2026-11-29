<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const token = typeof route.query.token === 'string' ? route.query.token : ''
const join = useJoinInvitation(token)

onMounted(() => (token ? join.loadPreview() : undefined))
</script>

<template>
  <IosPage class="!px-0 !pt-6 !pb-0" :title="t('join.title')">
    <p v-if="!token || join.invalidMessage.value" role="alert" class="text-danger">{{ t('join.invalid') }}</p>
    <template v-else-if="join.preview.value">
      <IosGroup>
        <IosRow :title="join.preview.value.householdName" :subtitle="t('join.asRole', { role: t(`roles.${join.preview.value.role}`) })" />
      </IosGroup>
      <p v-if="join.errorMessage.value" role="alert" class="text-danger">{{ join.errorMessage.value }}</p>
      <UiButton :loading="join.pending.value" @click="join.accept">{{ t('join.accept') }}</UiButton>
    </template>
    <p v-else role="status" class="text-sm text-secondary">{{ t('common.loading') }}</p>
  </IosPage>
</template>
