import { basePath, pathLocale } from '../../shared/locales'
import { loadEditorial } from '~/lib/editorial'
import { getAvailableLocales } from '~/lib/publication'

export default defineNuxtRouteMiddleware(async to => {
  const locale = pathLocale(to.path)
  if (!getAvailableLocales(basePath(to.path)).includes(locale)) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
  }
  await loadEditorial(locale)
})
