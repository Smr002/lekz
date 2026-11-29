import tailwindcss from "@tailwindcss/vite";
import { ROUTES } from "./shared/constants/routes";
import sq from "./i18n/locales/sq.json";

export default defineNuxtConfig({
  compatibilityDate: "2026-11-29",
  ssr: false,
  devtools: { enabled: true },

  modules: ["@pinia/nuxt", "@nuxtjs/i18n", "@vite-pwa/nuxt", "@nuxt/eslint"],

  // Components keep their file names regardless of the folder they live in.
  components: [{ path: "~/components", pathPrefix: false }],

  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },

  typescript: { strict: true },

  // A SPA build emits no HTML by default. The service worker needs the app shell precached to open offline.
  nitro: { prerender: { routes: [ROUTES.landing, ROUTES.home], crawlLinks: false } },

  app: {
    head: {
      htmlAttrs: { lang: "sq" },
      title: sq.landing.meta.title,
      link: [{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
      meta: [
        { name: "description", content: sq.landing.meta.description },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "default" },
        {
          name: "theme-color",
          content: "#edf3f0",
          media: "(prefers-color-scheme: light)",
        },
        {
          name: "theme-color",
          content: "#101d19",
          media: "(prefers-color-scheme: dark)",
        },
      ],
    },
  },

  i18n: {
    defaultLocale: "sq",
    strategy: "no_prefix",
    // Albanian is the default; the language the user picks is remembered by plugins/locale.client.ts.
    detectBrowserLanguage: false,
    locales: [
      { code: "sq", language: "sq-AL", name: "Shqip", file: "sq.json" },
      { code: "en", language: "en-GB", name: "English", file: "en.json" },
    ],
  },

  pwa: {
    registerType: "autoUpdate",
    manifest: {
      name: "Lekz",
      short_name: "Lekz",
      lang: "sq",
      display: "standalone",
      id: ROUTES.landing,
      start_url: ROUTES.home,
      background_color: "#edf3f0",
      theme_color: "#edf3f0",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        {
          src: "/icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable",
        },
      ],
    },
    generateSW: {
      navigateFallback: ROUTES.home,
      navigateFallbackDenylist: [/^\/api\//],
      globPatterns: ["**/*.{js,css,html,png,svg,ico}"],
    },
  },
});
