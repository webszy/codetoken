export const locales = ['en', 'zh'] as const
export type SiteLocale = typeof locales[number]
export const languageTag = { en: 'en', zh: 'zh-Hans' } as const
export const ogLocale = { en: 'en_US', zh: 'zh_CN' } as const
export type LocalePublication = Partial<Record<SiteLocale, 'draft' | 'noindex'>>

export function cleanPath(path: string) {
  return (path.split(/[?#]/)[0] ?? '').replace(/\/+$/, '') || '/'
}
export function pathLocale(path: string): SiteLocale {
  return /^\/zh(?:\/|$)/.test(cleanPath(path)) ? 'zh' : 'en'
}
export function basePath(path: string) {
  return cleanPath(path).replace(/^\/zh(?=\/|$)/, '') || '/'
}
// For registry URLs and compiled Markdown. Interactive links use the Nuxt i18n router.
export function localizedPath(path: string, locale: SiteLocale) {
  const base = basePath(path)
  return locale === 'en' ? base : base === '/' ? '/zh' : `/zh${base}`
}
export function allowIndexing(enabled: unknown, hostname: string) {
  return (enabled === true || enabled === 'true') && hostname.toLowerCase() === 'codetoken.cloud'
}
