import tailwindcss from "@tailwindcss/vite";
import { ROUTES } from "./shared/constants/routes";

export default defineNuxtConfig({
  compatibilityDate: "2026-11-29",
  devtools: { enabled: true },

  modules: ["@pinia/nuxt", "@nuxtjs/i18n", "@vite-pwa/nuxt", "@nuxt/eslint"],

  // Components keep their file names regardless of the folder they live in.
  components: [{ path: "~/components", pathPrefix: false }],

  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },

  typescript: { strict: true },
  // Keep the dashboard fallback independent of a separate Nuxt payload file.
  experimental: { payloadExtraction: false },

  // Only the public landing page renders on the server. The installed app uses a precached SPA shell.
  routeRules: {
    "/**": { ssr: false },
    [ROUTES.landing]: { ssr: true },
    ...Object.fromEntries(
      Object.values(ROUTES)
        .filter((path) => path !== ROUTES.landing)
        .map((path) => [path, { headers: { "X-Robots-Tag": "noindex" } }]),
    ),
  },
  nitro: { prerender: { routes: [ROUTES.home], crawlLinks: false } },
  runtimeConfig: {
    public: { siteUrl: process.env.APP_URL ?? "" },
  },

  app: {
    head: {
      htmlAttrs: { lang: "sq" },
      title: "Lekz",
      link: [
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      ],
      meta: [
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
      navigateFallbackDenylist: [/^\/(?:\?|$)/, /^\/api\//, /^\/(?:robots\.txt|sitemap\.xml)(?:\?|$)/],
      globIgnores: ["**/lekz-share.png"],
      globPatterns: ["**/*.{js,css,html,png,svg,ico}"],
    },
  },
});
