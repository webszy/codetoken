import { getAvailableLocales } from '~/lib/publication'
import { docPath, getPublishedDocs } from '~/lib/developer-directory'
import { pathLocale } from '../../shared/locales'
import type { Integration } from '~/types/developer'

export function useDeveloperDirectory() {
  const { articles, clients } = useSiteCopy()
  const locale = pathLocale(useRoute().path)
  const docs = getPublishedDocs().filter(d => getAvailableLocales(docPath(d)).includes(locale)).map(d => ({ ...d, ...articles[d.id]! }))
  const localizeTool = (tool: Integration) => ({
    ...tool,
    description: clients[tool.id]?.description ?? '',
    compatibility: clients[tool.id]?.compatibility ?? '',
  })
  return { locale, docs, localizeTool }
}
