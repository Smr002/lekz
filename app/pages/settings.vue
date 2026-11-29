<script setup lang="ts">
const { t } = useI18n()
const settings = useHouseholdSettings()
const formKey = ref(0)

async function create(name: string): Promise<void> {
  if (await settings.createHousehold(name)) formKey.value++
}
</script>

<template>
  <IosPage :title="t('nav.settings')">
    <LanguagePicker :locale="settings.locale.value" @choose="settings.chooseLocale" />
    <HouseholdSwitcher :households="settings.households.value" :current-id="settings.currentId.value" @select="settings.select" />
    <CreateHouseholdForm
      :key="formKey"
      :pending="settings.pending.value"
      :name-error="settings.nameError.value"
      :form-error="settings.errorMessage.value"
      @submit="create"
    />
  </IosPage>
</template>
