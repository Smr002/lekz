<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const { user, signOut } = useAuth()
const { current } = useHouseholds()

const links = [
  { to: ROUTES.wallets, labelKey: 'nav.wallets' },
  { to: ROUTES.categories, labelKey: 'nav.categories' },
  { to: ROUTES.budgets, labelKey: 'nav.budgets' },
  { to: ROUTES.recurring, labelKey: 'nav.recurring' },
  { to: ROUTES.rates, labelKey: 'nav.rates' },
  { to: ROUTES.members, labelKey: 'nav.members' },
  { to: ROUTES.settings, labelKey: 'nav.settings' },
] as const
</script>

<template>
  <IosPage :title="t('nav.more')">
    <IosGroup>
      <IosRow :title="user?.name ?? ''" :subtitle="current ? `${current.name} · ${t(`roles.${current.role}`)}` : user?.email" />
    </IosGroup>
    <IosGroup>
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="block active:bg-separator">
        <IosRow :title="t(link.labelKey)">
          <template #trailing><span class="text-secondary">›</span></template>
        </IosRow>
      </NuxtLink>
    </IosGroup>
    <UiButton variant="danger" @click="signOut">{{ t('auth.signOut') }}</UiButton>
  </IosPage>
</template>
