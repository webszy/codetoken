import type { Model, Provider, ProviderId } from '../types/catalog.ts'
import type { ModelPricing } from '../types/pricing.ts'
import { verifiedCatalog } from './verified-catalog.ts'

export interface CatalogSource {
  mode: 'mock' | 'live'
  updatedAt: string
  providerTerms: Partial<Record<ProviderId, Pick<Provider, 'status' | 'defaultMultiplier' | 'defaultMultiplierSourceUrl' | 'gatewaySourceUrl'>>>
  models: Model[]
  pricing: ModelPricing[]
}

export const catalogSource: CatalogSource = verifiedCatalog
