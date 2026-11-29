<script setup lang="ts">
import { ROUTES } from '#shared/constants/routes'

const { t } = useI18n()
const { user, signOut } = useAuth()
const { current } = useHouseholds()

const links = [
  { to: ROUTES.wallets, labelKey: 'nav.wallets', icon: 'M3 6h16a2 2 0 0 1 2 2v10H3zM3 6l13-3v3M16 12h5' },
  { to: ROUTES.categories, labelKey: 'nav.categories', icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { to: ROUTES.budgets, labelKey: 'nav.budgets', icon: 'M4 17h16M6 17V9m6 8V5m6 12v-5M4 21h16' },
  { to: ROUTES.recurring, labelKey: 'nav.recurring', icon: 'M4 10a8 8 0 0 1 14-4l2 2m0-4v4h-4M20 14a8 8 0 0 1-14 4l-2-2m0 4v-4h4' },
  { to: ROUTES.rates, labelKey: 'nav.rates', icon: 'M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4' },
  { to: ROUTES.members, labelKey: 'nav.members', icon: 'M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-4a4 4 0 0 1 0 8' },
  { to: ROUTES.settings, labelKey: 'nav.settings', icon: 'M4 7h16M4 17h16M8 4v6m8 4v6' },
] as const
</script>

<template>
  <IosPage :title="t('nav.more')">
    <IosGroup v-if="user">
      <IosRow :title="user.name" :subtitle="current ? `${current.name} · ${t(`roles.${current.role}`)}` : user.email">
        <template #leading>
          <span class="grid size-10 place-items-center rounded-xl bg-accent text-base font-bold text-on-accent" aria-hidden="true">{{ user.name.trim().slice(0, 1).toLocaleUpperCase() }}</span>
        </template>
      </IosRow>
    </IosGroup>
    <IosGroup>
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="row-control">
        <IosRow :title="t(link.labelKey)">
          <template #leading>
            <span class="grid size-9 place-items-center rounded-xl bg-tint text-accent" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="size-[18px]" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path :d="link.icon" />
              </svg>
            </span>
          </template>
          <template #trailing><span aria-hidden="true" class="text-xl text-secondary">›</span></template>
        </IosRow>
      </NuxtLink>
    </IosGroup>
    <UiButton variant="danger" @click="signOut">{{ t('auth.signOut') }}</UiButton>
  </IosPage>
</template>
