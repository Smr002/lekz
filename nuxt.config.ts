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

  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'theme-color', content: '#f2f2f7', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#000000', media: '(prefers-color-scheme: dark)' },
      ],
    },
  },

  i18n: {
    defaultLocale: 'sq',
    strategy: 'no_prefix',
    // Albanian is the default; the language the user picks is remembered by plugins/locale.client.ts.
    detectBrowserLanguage: false,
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
