<script setup lang="ts">
const { t } = useI18n()
const { money } = useFormat()
const groceryExpenseMinor = 245000
</script>

<template>
  <div class="mt-9 grid gap-4 sm:grid-cols-2">
    <article class="panel flex flex-col gap-4 p-5 sm:p-7">
      <h3 class="text-2xl font-bold tracking-tight">{{ t('landing.households.sharedTitle') }}</h3>
      <p class="grow leading-relaxed text-secondary">{{ t('landing.households.sharedBody') }}</p>
      <IosGroup>
        <IosRow :title="t('landing.preview.familyWallet')" :subtitle="t('wallets.shared')" value="ALL">
          <template #leading>
            <span class="landing-feature-icon" aria-hidden="true">◎</span>
          </template>
        </IosRow>
        <IosRow :title="t('landing.preview.groceries')" :value="`−${money(groceryExpenseMinor, 'ALL')}`" />
      </IosGroup>
    </article>
    <article class="panel flex flex-col gap-4 p-5 sm:p-7">
      <h3 class="text-2xl font-bold tracking-tight">{{ t('landing.households.privateTitle') }}</h3>
      <p class="grow leading-relaxed text-secondary">{{ t('landing.households.privateBody') }}</p>
      <IosGroup>
        <IosRow :title="t('landing.preview.personalWallet')" :subtitle="t('wallets.private')" value="ALL">
          <template #leading>
            <span class="landing-feature-icon" aria-hidden="true">◇</span>
          </template>
        </IosRow>
        <IosRow :title="t('landing.preview.coffee')" :subtitle="t('transactions.private')" />
      </IosGroup>
    </article>
  </div>
</template>
