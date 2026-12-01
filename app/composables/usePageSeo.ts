import { allowIndexing, languageTag, pathLocale } from '../../shared/locales'
import type { PageText } from '~/copy/catalog.en'
import { pageMetadata, pageSchema, type PageLink } from '~/lib/seo'

export function useNavigationCrumbs() {
  const { t } = useI18n()
  return {
    homeCrumb: { name: t('nav.home'), path: '/' }, providersCrumb: { name: t('nav.providers'), path: '/providers' },
    modelsCrumb: { name: t('nav.models'), path: '/models' }, docsCrumb: { name: t('nav.docs'), path: '/docs' },
    integrationsCrumb: { name: t('nav.integrations'), path: '/integrations' },
  }
}
export function usePageSeo(text: PageText, crumbs: PageLink[], items?: MaybeRefOrGetter<PageLink[]>) {
  const locale = pathLocale(useRoute().path)
  const indexing = !import.meta.dev && allowIndexing(useRuntimeConfig().public.indexingEnabled, useRequestURL().hostname)
  const { canonical, alternates, meta } = pageMetadata(text, crumbs.at(-1)!.path, locale, indexing)
  useSeoMeta(meta)
  useHead(() => ({
    htmlAttrs: { lang: languageTag[locale] },
    link: [{ rel: 'canonical', href: canonical }, ...alternates.map(a => ({ rel: 'alternate' as const, type: 'text/html', ...a }))],
    script: [{ key: 'page-schema', type: 'application/ld+json', textContent: JSON.stringify(pageSchema(crumbs, toValue(items), locale, text)).replace(/</g, '\\u003c') }],
  }))
}
