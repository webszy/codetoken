import { allowIndexing } from '../../shared/locales'
import { site } from '../../app/data/site'

export default defineEventHandler(event => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const enabled = !import.meta.dev && allowIndexing(useRuntimeConfig(event).public.indexingEnabled, getRequestURL(event).hostname)
  return enabled ? `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${site.url}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n'
})
