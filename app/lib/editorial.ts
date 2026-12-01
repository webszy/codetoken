import type { SiteLocale } from '../../shared/locales.ts'
import type { Editorial } from '../copy/en.ts'

// Only immutable translation resources are shared between SSR requests.
const resources: Partial<Record<SiteLocale, Editorial>> = {}
export async function loadEditorial(locale: SiteLocale) {
  if (!resources[locale]) {
    const source = locale === 'en' ? (await import('../copy/en')).default : (await import('../copy/zh.json')).default
    resources[locale] = source as Editorial
  }
}
export function editorialFor(locale: SiteLocale): Editorial {
  const resource = resources[locale]
  if (!resource) throw new Error(`Editorial resource not loaded: ${locale}`)
  return resource
}
