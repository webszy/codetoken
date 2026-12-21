import { getAvailableLocales } from '~/lib/publication'
import { docPath, getPublishedDocs, hasSetupGuide, integrationPath } from '~/lib/developer-directory'
import { pathLocale } from '../../shared/locales'
import type { Integration } from '~/types/developer'

export function useDeveloperDirectory() {
  const { articles, clients } = useSiteCopy()
  const locale = pathLocale(useRoute().path)
  const docs = getPublishedDocs().filter(d => getAvailableLocales(docPath(d)).includes(locale)).map(d => ({ ...d, ...articles[d.id]! }))
  const localizeTool = (tool: Integration) => ({
    ...tool,
    name: clients[tool.id]?.name ?? tool.name,
    description: clients[tool.id]?.description ?? '',
    compatibility: clients[tool.id]?.compatibility ?? '',
  })
  // Cards share the localized Docs summary. The standalone CLI guide keeps its own metadata.
  function toolCard(tool: Integration) {
    const localized = localizeTool(tool)
    const setup = docs.find(d => d.id === tool.setupDocId)
    const guides = setup ? [{ name: setup.title, path: docPath(setup) }] : []
    if (hasSetupGuide(tool)) guides.push({ name: tool.guideName ?? tool.name, path: integrationPath(tool) })
    return { ...localized, description: setup?.description ?? localized.description, guides }
  }
  return { locale, docs, localizeTool, toolCard }
}
