import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/icon'],
  css: [
    '~/assets/css/fonts.css',
    '~/assets/css/main.css',
    '~/assets/css/vendor.css',
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  components: [
    { path: '~/components/layout', pathPrefix: false },
    { path: '~/components/home', pathPrefix: false },
    { path: '~/components/shared', pathPrefix: false },
    { path: '~/components/animations', pathPrefix: false },
  ],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'CodeToken',
      meta: [
        { name: 'theme-color', content: '#05060b' },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/favicon.svg' },
      ],
    },
  },
  nitro: {
    prerender: {
      routes: ['/'],
    },
  },
  routeRules: {
    '/': { prerender: true },
  },
  typescript: {
    strict: true,
  },
  eslint: {
    config: {
      stylistic: false,
    },
  },
})
