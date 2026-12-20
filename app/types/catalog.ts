import type { LocalePublication } from '../../shared/locales.ts'
export type Availability = 'available' | 'coming-soon' | 'unavailable' | 'unknown'
export type ProviderId = 'openai' | 'anthropic' | 'deepseek'
export type Capability = 'reasoning' | 'tools' | 'streaming' | 'vision' | 'structured-output' | 'image-generation' | 'voice' | 'audio-input' | 'video-input'

export interface Provider {
  locales?: LocalePublication
  id: ProviderId
  slug: string
  name: string
  family: string
  logo: string
  websiteUrl: string
  officialStatusUrl?: string
  pricingUrl: string
  status: Availability
  defaultMultiplier?: number
  defaultMultiplierSourceUrl?: string
  gatewaySourceUrl?: string
}

export interface Model {
  locales?: LocalePublication
  id: string
  slug: string
  providerId: ProviderId
  name: string
  description?: string
  release?: { nativeId: string; date: string; sourceUrl: string }
  apiModelId?: string
  status: Availability
  /** Only features verified on the gateway belong here. */
  capabilities?: Capability[]
  nativeCapabilities?: Capability[]
  contextWindow?: number
  maxOutputTokens?: number
  family?: string
  specUrl?: string
  listingSourceUrl?: string
  publish?: boolean
}
