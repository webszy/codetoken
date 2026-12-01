import { allowIndexing, basePath, cleanPath } from '../../shared/locales'

export default defineEventHandler(event => {
  const url = getRequestURL(event)
  if (import.meta.dev || !allowIndexing(useRuntimeConfig(event).public.indexingEnabled, url.hostname))
    setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  if (basePath(url.pathname) === '/radar') {
    setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
    throw createError({ statusCode: 410, statusMessage: 'Gone' })
  }
  // Redirect internal absolute paths only. Ignore assets, API paths and malformed network paths.
  if (/^\/[a-z0-9/-]+\/$/.test(url.pathname) && !url.pathname.includes('//') && !url.pathname.startsWith('/api/'))
    return sendRedirect(event, cleanPath(url.pathname) + url.search, 301)
})
