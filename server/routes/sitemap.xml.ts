import { allowIndexing } from '../../shared/locales'
import { getSitemapEntries } from '../../app/lib/publication'

export default defineEventHandler(event => {
  if (import.meta.dev || !allowIndexing(useRuntimeConfig(event).public.indexingEnabled, getRequestURL(event).hostname))
    throw createError({ statusCode: 404, statusMessage: 'Sitemap unavailable in preview' })
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  const entries = getSitemapEntries().map(url => `<url><loc>${url}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`
})
