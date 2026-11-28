/**
 * Global site config for the CodeToken marketing site.
 * English copy lives here for now. A future @nuxtjs/i18n pass can
 * move these strings into locales for English and Simplified Chinese.
 * Do not emit hreflang or extra locale routes until those pages exist.
 */
export const site = {
  name: 'CodeToken',
  url: 'https://codetoken.cloud',
  apiUrl: 'https://api.codetoken.cloud',
  locale: 'en',
  description: 'CodeToken marketing preview. Template demonstration copy on this page is not live product information.',
  themeColor: '#05060b',
} as const

export type SiteConfig = typeof site
