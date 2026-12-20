import type { Availability, Capability } from '../types/catalog.ts'
import { gatewayAvailability, type CatalogRow } from './catalog.ts'
import { tokenMultiplier } from './pricing.ts'

export const sortLabels = {
  catalog: 'Catalog order',
  'input-asc': 'CodeToken input · low to high',
  'input-desc': 'CodeToken input · high to low',
  'output-asc': 'CodeToken output · low to high',
  'output-desc': 'CodeToken output · high to low',
  'official-input-asc': 'Official input · low to high',
  'official-input-desc': 'Official input · high to low',
  'official-output-asc': 'Official output · low to high',
  'official-output-desc': 'Official output · high to low',
  'multiplier-asc': 'Comparable input multiplier · low to high',
  'multiplier-desc': 'Comparable input multiplier · high to low',
} as const
export interface CatalogFilters {
  q: string
  provider: string
  availability: Availability | 'all'
  capability: Capability | 'all'
  sort: keyof typeof sortLabels
}

export function filterCatalog(rows: CatalogRow[], filters: CatalogFilters) {
  const term = filters.q.trim().toLowerCase()
  const matches = rows.filter(
    ({ model, provider }) =>
      (filters.provider === 'all' || filters.provider === provider.slug) &&
      (filters.availability === 'all' || gatewayAvailability(model, provider) === filters.availability) &&
      (filters.capability === 'all' || model.nativeCapabilities?.includes(filters.capability)) &&
      (!term ||
        [model.name, model.slug, model.apiModelId, model.release?.nativeId].some((value) => value?.toLowerCase().includes(term))),
  )
  if (filters.sort === 'catalog') return matches
  const sort = filters.sort
  function value(row: CatalogRow) {
    if (sort.startsWith('multiplier'))
      return row.quote?.comparisonGroup === 'standard' ? tokenMultiplier(row.rates, 'input') : null
    const rates = sort.startsWith('official') ? row.rates.official : row.rates.effective
    return rates[sort.includes('output') ? 'output' : 'input'] ?? null
  }
  return matches.sort((a, b) => {
    const left = value(a)
    const right = value(b)
    if (left === null || right === null) return Number(left === null) - Number(right === null)
    return sort.endsWith('desc') ? right - left : left - right
  })
}
