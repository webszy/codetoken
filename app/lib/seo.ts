import { site } from '../data/site.ts'
import type { PageText } from '../copy/catalog.en.ts'
import { getAvailableLocales, getLocalizedPageUrl } from './publication.ts'
import { basePath, languageTag, ogLocale, pathLocale, type SiteLocale } from '../../shared/locales.ts'

export interface PageLink {
  name: string
  path: string
}
export const homeCrumb = { name: 'Home', path: '/' }

export function pageMetadata(text: PageText, path: string, locale: SiteLocale = pathLocale(path), indexing = false) {
  const canonical = getLocalizedPageUrl(path, locale)
  const languages = getAvailableLocales(path, true)
  const eligible = languages.includes(locale)
  const alternates: { hreflang: string; href: string }[] = eligible
    ? languages.map(lang => ({ hreflang: languageTag[lang], href: getLocalizedPageUrl(path, lang) }))
    : []
  if (eligible && languages.includes('en')) {
    alternates.push({ hreflang: 'x-default', href: getLocalizedPageUrl(path, 'en') })
  }
  const image = `${site.url}/og-image.png`
  return {
    canonical, alternates,
    meta: {
      title: text.title,
      description: text.description,
      robots: indexing && eligible ? 'index, follow' : 'noindex, nofollow',
      ogTitle: text.title,
      ogDescription: text.description,
      ogType: 'website' as const,
      ogSiteName: site.name,
      ogUrl: canonical,
      ogLocale: ogLocale[locale],
      ogLocaleAlternate: eligible ? languages.filter(l => l !== locale).map(l => ogLocale[l]) : [],
      ogImage: image,
      ogImageWidth: 512,
      ogImageHeight: 512,
      ogImageType: 'image/png' as const,
      ogImageAlt: site.name,
      twitterCard: 'summary' as const,
      twitterTitle: text.title,
      twitterDescription: text.description,
      twitterImage: image,
    },
  }
}

export function pageSchema(crumbs: PageLink[], items: PageLink[] = [], locale: SiteLocale = 'en', text?: PageText) {
  const url = (path: string) => getLocalizedPageUrl(path, locale)
  const path = basePath(crumbs.at(-1)!.path)
  const canonical = url(path)
  const website = `${url('/')}#website`
  const organization = `${site.url}/#organization`
  const graph: Record<string, unknown>[] = [{
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(c.path) })),
  }]
  const publishedItems = items.filter(item => getAvailableLocales(item.path).includes(locale))
  if (publishedItems.length) {
    graph.push({
      '@type': 'ItemList', '@id': `${canonical}#items`,
      itemListElement: publishedItems.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: url(c.path) })),
    })
  }
  const collection = ['/models', '/providers', '/docs', '/integrations', '/pricing'].includes(path)
  const article = path.startsWith('/docs/') || path.startsWith('/integrations/')
  graph.push(
    {
      '@type': article ? 'TechArticle' : collection ? 'CollectionPage' : 'WebPage',
      url: canonical,
      name: text?.title ?? crumbs.at(-1)!.name,
      description: text?.description,
      inLanguage: languageTag[locale],
      isPartOf: { '@id': website },
      ...(publishedItems.length && collection ? { mainEntity: { '@id': `${canonical}#items` } } : {}),
    },
    { '@type': 'Organization', '@id': organization, name: site.name, url: site.url, logo: site.url + site.logo },
    { '@type': 'WebSite', '@id': website, name: site.name, url: url('/'), inLanguage: languageTag[locale], publisher: { '@id': organization } },
  )
  return { '@context': 'https://schema.org', '@graph': graph }
}
