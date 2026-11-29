import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-29',
  ssr: false,
  devtools: { enabled: true },

  modules: ['@pinia/nuxt', '@nuxtjs/i18n', '@vite-pwa/nuxt', '@nuxt/eslint'],

  // Components keep their file names regardless of the folder they live in.
  components: [{ path: '~/components', pathPrefix: false }],

  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  typescript: { strict: true },

  i18n: {
    defaultLocale: 'sq',
    strategy: 'no_prefix',
    locales: [
      { code: 'sq', language: 'sq-AL', name: 'Shqip', file: 'sq.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
    ],
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Lekz',
      short_name: 'Lekz',
      lang: 'sq',
      display: 'standalone',
      start_url: '/',
    },
    generateSW: { navigateFallback: '/' },
  },
})
