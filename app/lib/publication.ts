import { docs } from '../data/docs.ts'
import { integrations } from '../data/integrations.ts'
import { site } from '../data/site.ts'
import { getModels, getProviders, modelPath, providerPath } from './catalog.ts'
import { docPath, hasSetupGuide, integrationPath } from './developer-directory.ts'
import { basePath, localizedPath, locales, type LocalePublication, type SiteLocale } from '../../shared/locales.ts'

export interface Publication {
  path: string
  indexable: boolean
  locales?: LocalePublication
}
export const publications: Publication[] = [
  ...['/', '/pricing', '/providers', '/models', '/integrations', '/calculator', '/docs', '/status'].map(path => ({ path, indexable: true })),
  ...getProviders().map(p => ({ path: providerPath(p), indexable: p.status !== 'coming-soon', locales: p.locales })),
  ...getModels().map(m => ({ path: modelPath(m), indexable: m.status !== 'coming-soon', locales: m.locales })),
  ...integrations.filter(hasSetupGuide).map(t => ({ path: integrationPath(t), indexable: t.indexable, locales: t.locales })),
  ...docs.filter(d => d.status === 'published').map(d => ({ path: docPath(d), indexable: d.indexable, locales: d.locales })),
]
const byPath = new Map(publications.map(p => [p.path, p]))
export const getPublication = (path: string) => byPath.get(basePath(path))
export function getAvailableLocales(path: string, indexableOnly = false) {
  const page = getPublication(path)
  return locales.filter(l => page && page.locales?.[l] !== 'draft' && (!indexableOnly || (page.indexable && page.locales?.[l] !== 'noindex')))
}
export function getPublishedRoutes(locale: SiteLocale, indexableOnly = false) {
  return publications.filter(p => getAvailableLocales(p.path, indexableOnly).includes(locale)).map(p => localizedPath(p.path, locale))
}
export const getIndexableRoutes = (locale: SiteLocale) => getPublishedRoutes(locale, true)
export const getLocalizedPageUrl = (path: string, locale: SiteLocale) => site.url + localizedPath(path, locale)
export const getSitemapEntries = () => locales.flatMap(locale => getIndexableRoutes(locale).map(path => site.url + path))
