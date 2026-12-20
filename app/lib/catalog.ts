import { scopeCopy } from '../copy/home.ts'
import { catalogSource, type CatalogSource } from '../data/catalog-source.ts'
import { providers } from '../data/providers.ts'
import type { Availability, Model, Provider, ProviderId } from '../types/catalog.ts'
import { tokenKinds, type ModelPricing } from '../types/pricing.ts'
import { publishedMixCost, resolvePricing, validRate, type ResolvedPricing } from './pricing.ts'

export interface CatalogRow {
  id: string
  model: Model
  provider: Provider
  quote?: ModelPricing
  rates: ResolvedPricing
}

const pathSegment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
function validDate(value?: string) {
  return (
    !!value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value)
  )
}
function sourceUrl(value?: string) {
  return !!value && URL.canParse(value) && new URL(value).protocol === 'https:'
}
function unique(values: string[], label: string) {
  if (new Set(values).size !== values.length || values.some((value) => !value.trim()))
    throw new Error(`Invalid or duplicate ${label}`)
}

export function validateCatalog(source: CatalogSource, brands: Provider[]) {
  unique(
    brands.map((p) => p.id),
    'provider ID',
  )
  unique(
    brands.map((p) => p.slug),
    'provider slug',
  )
  unique(
    source.models.map((m) => m.id),
    'model ID',
  )
  unique(
    source.models.map((m) => m.slug),
    'model slug',
  )
  unique(
    source.models.filter((m) => m.apiModelId).map((m) => `${m.providerId}/${m.apiModelId}`),
    'gateway model alias',
  )
  unique(
    source.models.flatMap((m) => m.release ? [`${m.providerId}/${m.release.nativeId}`] : []),
    'provider model ID',
  )
  unique(
    source.pricing.map((q) => q.id),
    'quote ID',
  )
  unique(
    source.pricing.map((q) => `${q.modelId}/${q.scopeKey}`),
    'model pricing tier',
  )
  if (!validDate(source.updatedAt)) throw new Error('Invalid catalog date')
  const brandIds = new Set(brands.map((p) => p.id))
  for (const id of Object.keys(source.providerTerms)) {
    if (!brandIds.has(id as ProviderId)) throw new Error(`Unknown provider terms for ${id}`)
  }
  for (const p of brands) {
    if (!pathSegment.test(p.slug) || !sourceUrl(p.pricingUrl)) throw new Error(`Invalid provider ${p.id}`)
    if (p.defaultMultiplier !== undefined && !validRate(p.defaultMultiplier))
      throw new Error(`Invalid provider multiplier for ${p.id}`)
    if (
      source.mode === 'live' &&
      p.defaultMultiplier !== undefined &&
      !sourceUrl(p.defaultMultiplierSourceUrl)
    )
      throw new Error(`Missing default multiplier source for ${p.id}`)
    if (source.mode === 'live' && p.status === 'available' && !sourceUrl(p.gatewaySourceUrl))
      throw new Error(`Missing gateway source for ${p.id}`)
  }
  for (const model of source.models) {
    if (model.release && (
      !model.release.nativeId.trim() || !validDate(model.release.date) || model.release.date > source.updatedAt ||
      !sourceUrl(model.release.sourceUrl) || !sourceUrl(model.specUrl) ||
      (!model.listingSourceUrl && (model.status !== 'unknown' || model.apiModelId || model.capabilities?.length))
    )) throw new Error(`Invalid provider release ${model.id}`)
    if (!brandIds.has(model.providerId) || !pathSegment.test(model.slug))
      throw new Error(`Invalid model ${model.id}`)
    if (
      source.mode === 'live' &&
      model.status === 'available' &&
      (!sourceUrl(model.listingSourceUrl) || !sourceUrl(model.specUrl) || /^sample-/i.test(model.id))
    )
      throw new Error(`Missing documented model listing for ${model.id}`)
  }
  const modelProviders = new Map(source.models.map((m) => [m.id, m.providerId]))
  for (const q of source.pricing) {
    if (
      !modelProviders.has(q.modelId) ||
      q.currency !== 'USD' ||
      q.unit !== (q.media?.kind === 'live' ? 'MINUTE' : '1M_TOKENS') ||
      (q.calculation !== undefined && !['linear', 'nonlinear'].includes(q.calculation)) ||
      !Object.hasOwn(scopeCopy, q.scopeKey)
    )
      throw new Error(`Invalid pricing tier ${q.id}`)
    if (q.media && (q.calculation !== 'nonlinear' || q.scopeKey !== q.media.kind ||
      Object.keys(q.official).length || Object.entries(q.media).some(([k, v]) => k !== 'kind' && !validRate(v))))
      throw new Error(`Invalid media rates ${q.id}`)
    const rates = [q.official, q.effectiveOverride, q.multipliers]
    for (const priceMap of rates) {
      for (const [kind, rate] of Object.entries(priceMap ?? {})) {
        if (
          !tokenKinds.some((k) => k === kind) ||
          q.notApplicable?.some((k) => k === kind) ||
          !validRate(rate)
        )
          throw new Error(`Invalid ${kind} rate in ${q.id}`)
      }
    }
    if (q.multiplier !== undefined && !validRate(q.multiplier))
      throw new Error(`Invalid multiplier in ${q.id}`)
    if (source.mode === 'mock') continue
    if (
      q.basis === 'mock' ||
      !sourceUrl(q.sourceUrl) ||
      !validDate(q.checkedAt) ||
      q.checkedAt! > source.updatedAt ||
      (q.updatedAt !== undefined && !validDate(q.updatedAt))
    )
      throw new Error(`Invalid official pricing evidence in ${q.id}`)
    const provider = brands.find((b) => b.id === modelProviders.get(q.modelId))
    const usesOnlyDefault =
      q.multiplier === undefined &&
      !q.multipliers &&
      !q.effectiveOverride &&
      provider?.defaultMultiplier !== undefined
    if (
      q.basis === 'confirmed' &&
      !sourceUrl(q.gatewaySourceUrl) &&
      !(usesOnlyDefault && sourceUrl(provider?.defaultMultiplierSourceUrl))
    )
      throw new Error(`Missing gateway pricing source in ${q.id}`)
    const mix = q.publishedMix
    if (mix && (!sourceUrl(mix.sourceUrl) || publishedMixCost(q, 1_000_000) === null))
      throw new Error(`Invalid published mix in ${q.id}`)
  }
}

export const getProviders = () => providers
export const getProviderBySlug = (slug: string) => providers.find((provider) => provider.slug === slug)
export function isPublishableModel(model: Model) {
  // Editorial completeness is checked at build time, before any route can ship.
  return (
    catalogSource.mode === 'live' &&
    model.publish !== false &&
    sourceUrl(model.specUrl) &&
    (sourceUrl(model.listingSourceUrl) || (model.status === 'unknown' && sourceUrl(model.release?.sourceUrl))) &&
    catalogSource.models.some(record => record.id === model.id && record.slug === model.slug)
  )
}
export const getModels = () => catalogSource.models.filter(isPublishableModel)
export const newestFirst = (a: Model, b: Model) => (b.release?.date ?? '').localeCompare(a.release?.date ?? '')
export const getModelBySlug = (slug: string) => getModels().find((model) => model.slug === slug)
export const getModelsByProvider = (id: ProviderId) => getModels().filter((model) => model.providerId === id)
export const getModelPricing = (id: string) => catalogSource.pricing.filter((quote) => quote.modelId === id)
export const providerPath = (p: Provider) => `/providers/${p.slug}`
export const modelPath = (m: Model) => `/models/${m.slug}`
export function gatewayAvailability(model: Model, provider: Provider): Availability {
  if (provider.status === 'available') return model.status
  if (provider.status === 'unknown' && model.status !== 'available') return model.status
  return provider.status
}

export const catalog: CatalogRow[] = getModels().flatMap((model) => {
  const provider = providers.find((p) => p.id === model.providerId)!
  const quotes = getModelPricing(model.id)
  return (quotes.length ? quotes : [undefined]).map((quote) => ({
    id: quote?.id ?? model.id,
    model,
    provider,
    quote,
    rates: resolvePricing(
      quote,
      provider.defaultMultiplier,
      gatewayAvailability(model, provider) === 'available',
    ),
  }))
})
export const getEffectivePricing = (modelId: string) => catalog.filter((row) => row.model.id === modelId)
export const isAvailable = (model: Model) =>
  model.status === 'available' && providers.some((p) => p.id === model.providerId && p.status === 'available')
export const getRelatedModels = (model: Model) =>
  getModelsByProvider(model.providerId)
    .filter((m) => m.id !== model.id && isAvailable(m))
    .slice(0, 3)

export function getProviderPricingSummary(id: ProviderId) {
  const rows = catalog.filter((row) => row.provider.id === id && isAvailable(row.model))
  const effective = rows.flatMap((r) => r.rates.effective.input ?? [])
  const official = rows.flatMap((r) => r.rates.official.input ?? [])
  const values = effective.length ? effective : official
  return {
    availableCount: new Set(rows.map((r) => r.model.id)).size,
    basis: effective.length ? 'effective' : 'official',
    min: values.length ? Math.min(...values) : null,
    max: values.length ? Math.max(...values) : null,
  }
}
