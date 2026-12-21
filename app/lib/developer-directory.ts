import { docs } from '../data/docs.ts'
import { integrations } from '../data/integrations.ts'
import type { Integration, DocPage } from '../types/developer.ts'
import type { Model, Provider } from '../types/catalog.ts'

export const getPublishedDocs = (records = docs) => records.filter((d) => d.status === 'published')
export const getIndexableDocs = (records = docs) => getPublishedDocs(records).filter((d) => d.indexable)
export const docPath = (doc: DocPage) => `/docs/${doc.slug}`
export const getDocBySlug = (slug: string) => getPublishedDocs().find((d) => d.slug === slug)
export const hasSetupGuide = (tool: Integration) =>
  !!(tool.guideId && tool.sourceUrl && tool.verifiedAt && ['supported', 'experimental'].includes(tool.status))
export const getIndexableIntegrations = (records = integrations) =>
  records.filter((t) => hasSetupGuide(t) && t.indexable && t.status === 'supported')
export const integrationPath = (tool: Integration) => `/integrations/${tool.slug}`
export const getIntegrationBySlug = (slug: string) =>
  integrations.find((t) => t.slug === slug && hasSetupGuide(t))
export const integrationSeo = (t: Integration, title = `${t.name} API Integration & Setup Guide · CodeToken`) => ({
  title,
  description: t.description,
})
export const docSeo = (doc: DocPage, title = `${doc.title} · CodeToken Docs`) => ({
  title,
  description: doc.description,
})
export function filterIntegrations(q: string, category: string, provider: string, status: string, names?: Record<string, { name: string }>) {
  return integrations.filter(
    (t) =>
      [t.name, names?.[t.id]?.name, t.guideName, t.setupDocId?.replaceAll('-', ' ')].some(name => name?.toLowerCase().includes(q.trim().toLowerCase())) &&
      (!category || t.category === category) &&
      (!provider || t.supportedProviderIds.some((id) => id === provider)) &&
      (!status || t.status === status),
  )
}

export function validateDeveloperDirectory(
  tools: Integration[],
  articles: DocPage[],
  models: Model[],
  providers: Provider[],
) {
  const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  for (const group of [tools, articles]) {
    for (const key of ['id', 'slug'] as const) {
      const values = group.map((item) => item[key])
      if (
        new Set(values).size !== values.length ||
        values.some((value) => key === 'id' ? !segment.test(value) : !value.split('/').every((s) => segment.test(s)))
      )
        throw new Error(`Invalid or duplicate developer ${key}`)
    }
  }
  const guideIds = tools.flatMap((t) => (t.guideId ? [t.guideId] : []))
  if (new Set(guideIds).size !== guideIds.length) throw new Error('Duplicate integration guide')
  const published = getPublishedDocs(articles)
  for (const d of published) {
    if (!d.title || !d.description || !validDate(d.updatedAt)) throw new Error(`Incomplete document ${d.id}`)
  }
  for (const t of tools) {
    if (t.slug.includes('/') || (t.guideId && !segment.test(t.guideId)))
      throw new Error(`Invalid integration path ${t.id}`)
    if (
      t.supportedProviderIds.some((id) => !providers.some((p) => p.id === id)) ||
      t.supportedModelIds.some(
        (id) => !models.some((m) => m.id === id && t.supportedProviderIds.includes(m.providerId)),
      )
    )
      throw new Error(`Invalid client compatibility for ${t.id}`)
    if (hasSetupGuide(t) && t.supportedModelIds.some((id) => !models.find((m) => m.id === id)?.apiModelId))
      throw new Error(`Missing gateway model ID for ${t.id}`)
    if ((t.status === 'documented' || t.setupDocId) && !published.some(d => d.id === t.setupDocId))
      throw new Error(`Unpublished setup document for ${t.id}`)
    if (t.relatedDocIds.some((id) => !published.some((d) => d.id === id)))
      throw new Error(`Unpublished related document for ${t.id}`)
    if (t.guideId || t.indexable || t.status === 'supported') {
      if (
        !hasSetupGuide(t) ||
        !validDate(t.verifiedAt) ||
        !t.sourceUrl?.startsWith('https://') ||
        (t.indexable && t.status !== 'supported')
      )
        throw new Error(`Missing verified setup for ${t.id}`)
    }
  }
}
function validDate(value?: string) {
  return (
    !!value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value)
  )
}
