<script setup lang="ts">
const { t } = useI18n()
const settings = useHouseholdSettings()
const formKey = ref(0)

async function create(name: string): Promise<void> {
  if (await settings.createHousehold(name)) formKey.value++
}
</script>

<template>
  <IosPage from-more :title="t('nav.settings')">
    <IncomeSettings />
    <LanguagePicker :locale="settings.locale.value" @choose="settings.chooseLocale" />
    <BaseCurrencyPicker v-if="settings.canManageHousehold.value && settings.current.value" :currency="settings.current.value.baseCurrency" @choose="settings.chooseBaseCurrency" />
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
