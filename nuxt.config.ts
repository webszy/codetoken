import { fileURLToPath } from 'node:url'
import { validateTranslations } from './build/translations'
import { getPublishedRoutes } from './app/lib/publication'
import { basePath, locales } from './shared/locales'
import tailwindcss from '@tailwindcss/vite'
import { getProviders, validateCatalog } from './app/lib/catalog'
import { catalogSource } from './app/data/catalog-source'

validateCatalog(catalogSource, getProviders())
validateTranslations(fileURLToPath(new URL('.', import.meta.url)))

const indexingEnabled = process.env.SEO_INDEXING_ENABLED === 'true' && process.env.NODE_ENV !== 'development'
const dynamicRoutes = new Set(['/pricing', '/models', '/calculator', '/status', '/integrations'])
const prerenderRoutes = indexingEnabled ? [] : locales.flatMap(locale => getPublishedRoutes(locale)).filter(path => !dynamicRoutes.has(basePath(path)))

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/icon', '@nuxtjs/i18n'],
  runtimeConfig: { public: { indexingEnabled } },
  i18n: {
    defaultLocale: 'en', strategy: 'prefix_except_default', baseUrl: 'https://codetoken.cloud',
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'zh', language: 'zh-Hans', name: '简体中文', file: 'zh.json' },
    ],
  },
  css: [
    '~/assets/css/fonts.css',
    '~/assets/css/main.css',
    '~/assets/css/vendor.css',
    '~/assets/css/home.css',
    '~/assets/css/catalog.css',
    '~/assets/css/developer.css',
    '~/assets/css/status.css',
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  components: [
    { path: '~/components/layout', pathPrefix: false },
    { path: '~/components/home', pathPrefix: false },
    { path: '~/components/shared', pathPrefix: false },
    { path: '~/components/catalog', pathPrefix: false },
    { path: '~/components/developer', pathPrefix: false },
    { path: '~/components/status', pathPrefix: false },
  ],
  app: {
    head: {
      title: 'CodeToken',
      meta: [
        { name: 'theme-color', content: '#05060b' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/favicon.svg' },
      ],
    },
  },
  nitro: {
    prerender: {
      // Workers Static Assets serves name.html at the site's slashless canonical URL.
      autoSubfolderIndex: false,
      crawlLinks: false,
      routes: prerenderRoutes,
    },
  },
  routeRules: {
    '/logo.svg': { redirect: { to: '/favicon.svg', statusCode: 301 } },
    '/index.html': { redirect: { to: '/', statusCode: 301 } },
    ...Object.fromEntries(prerenderRoutes.map(path => [path, { prerender: true }])),
    '/api/status/**': { prerender: false },
    '/sitemap.xml': { prerender: false },
    '/robots.txt': { prerender: false },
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
