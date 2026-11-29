<script setup lang="ts">
import { LOCALES } from '#shared/constants/locales'
import { ROUTES } from '#shared/constants/routes'
import { siteOrigin } from '#shared/seo/site-url'
import { amountLocaleKey } from '~/composables/useFormat'

definePageMeta({ layout: false })

// Keep sample amounts consistent between Node and browsers with different Albanian locale data.
provide(amountLocaleKey, 'en-GB')

const { t } = useI18n()
const { locale, chooseLocale } = usePreferredLocale()
const { user } = useAuth()
const { public: { siteUrl } } = useRuntimeConfig()
const origin = useState('landing-origin', () =>
  siteOrigin(import.meta.server ? (process.env.APP_URL ?? siteUrl) : siteUrl),
)
const canonicalUrl = computed(() => origin.value ? `${origin.value}${ROUTES.landing}` : undefined)
const shareImage = computed(() => origin.value ? `${origin.value}/lekz-share.png` : undefined)

useHead(() => ({ link: canonicalUrl.value ? [{ rel: 'canonical', href: canonicalUrl.value }] : [] }))

function changeLanguage(event: Event): void {
  if (!(event.target instanceof HTMLSelectElement)) return
  const selected = event.target.value
  const code = LOCALES.find((option) => option === selected)
  if (code) void chooseLocale(code)
}

useSeoMeta({
  title: () => t('landing.meta.title'),
  description: () => t('landing.meta.description'),
  ogTitle: () => t('landing.meta.title'),
  ogDescription: () => t('landing.meta.description'),
  ogType: 'website',
  ogSiteName: () => t('app.name'),
  ogLocale: 'sq_AL',
  ogUrl: canonicalUrl,
  ogImage: shareImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t('landing.preview.caption'),
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="landing">
    <header class="landing-header sticky top-0 z-20">
      <div class="landing-wrap flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <NuxtLink :to="ROUTES.landing" class="flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight">
          <img src="/icon-192.png" width="32" height="32" class="rounded-[0.65rem]" alt="">
          {{ t('app.name') }}
        </NuxtLink>
        <nav :aria-label="t('nav.primary')" class="hidden items-center gap-6 text-sm font-semibold text-secondary md:flex">
          <a href="#quick-entry">{{ t('landing.nav.quickEntry') }}</a>
          <a href="#households">{{ t('landing.nav.households') }}</a>
          <a href="#overview">{{ t('nav.reports') }}</a>
        </nav>
        <div class="flex flex-wrap items-center gap-2 sm:gap-4">
          <label>
            <span class="sr-only">{{ t('settings.language') }}</span>
            <select
              :value="locale"
              class="landing-locale min-h-11 cursor-pointer appearance-none rounded-xl border bg-transparent py-1 pr-7 pl-2.5 font-semibold"
              @change="changeLanguage"
            >
              <option v-for="code in LOCALES" :key="code" :value="code">{{ t(`settings.locales.${code}`) }}</option>
            </select>
          </label>
          <NuxtLink :to="user ? ROUTES.home : ROUTES.login" class="landing-button landing-button-small">
            {{ t(user ? 'landing.openApp' : 'auth.login.title') }}
          </NuxtLink>
        </div>
      </div>
    </header>

    <main>
      <section class="landing-hero">
        <div class="landing-wrap grid items-center gap-12 py-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-10 md:py-20 lg:py-24">
          <div class="mx-auto max-w-xl text-center md:mx-0 md:text-left">
            <h1 class="landing-headline font-bold">{{ t('landing.hero.title') }}<br><span>{{ t('landing.hero.accent') }}</span></h1>
            <p class="landing-hero-copy mx-auto mt-5 max-w-md text-lg leading-relaxed md:mx-0 sm:text-xl">{{ t('landing.hero.body') }}</p>
            <div class="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <NuxtLink :to="user ? ROUTES.home : ROUTES.signup" class="landing-button landing-button-hero">
                {{ t(user ? 'landing.openApp' : 'auth.signup.title') }}
              </NuxtLink>
              <a href="#quick-entry" class="landing-button landing-button-outline">{{ t('landing.hero.tryDemo') }}</a>
            </div>
          </div>
          <LandingPhone />
        </div>
      </section>

      <section id="quick-entry" class="landing-wrap landing-section grid items-center gap-8 py-17 md:grid-cols-2 md:gap-14 md:py-24">
        <div>
          <h2 class="landing-heading">{{ t('landing.entry.title') }}</h2>
          <p class="landing-copy mt-4">{{ t('landing.entry.body') }}</p>
          <p class="mt-5 border-l-2 border-accent pl-4 text-base leading-relaxed text-secondary">{{ t('landing.entry.offline') }}</p>
        </div>
        <LandingEntryDemo />
      </section>

      <section id="households" class="landing-section landing-tint py-17 md:py-24">
        <div class="landing-wrap">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="landing-heading">{{ t('landing.households.title') }}</h2>
            <p class="landing-copy mx-auto mt-4">{{ t('landing.households.body') }}</p>
          </div>
          <LandingWalletPreview />
        </div>
      </section>

      <section id="overview" class="landing-wrap landing-section grid items-center gap-8 py-17 md:grid-cols-2 md:gap-14 md:py-24">
        <div class="md:order-2">
          <h2 class="landing-heading">{{ t('landing.overview.title') }}</h2>
          <p class="landing-copy mt-4">{{ t('landing.overview.body') }}</p>
          <p class="mt-4 max-w-lg leading-relaxed text-secondary">{{ t('landing.overview.currencies') }}</p>
        </div>
        <LandingReportsPreview />
      </section>

      <section class="landing-closing px-4 py-16 text-center md:py-20">
        <h2 class="landing-heading">{{ t('landing.closing.title') }}</h2>
        <NuxtLink :to="user ? ROUTES.home : ROUTES.signup" class="landing-button landing-button-hero mt-6">
          {{ t(user ? 'landing.openApp' : 'auth.signup.title') }}
        </NuxtLink>
      </section>
    </main>

    <footer class="landing-wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6 text-sm text-secondary">
      <span class="font-semibold">{{ t('app.name') }} · {{ t('app.tagline') }}</span>
      <NuxtLink :to="user ? ROUTES.home : ROUTES.login" class="inline-flex min-h-11 items-center rounded-lg font-semibold text-accent">
        {{ t(user ? 'landing.openApp' : 'auth.login.title') }}
      </NuxtLink>
    </footer>
  </div>
</template>

<style src="~/assets/css/landing.css"></style>
