import type { LocalePublication } from '../../shared/locales.ts'
import type { ProviderId } from './catalog.ts'

export type IntegrationStatus = 'supported' | 'documented' | 'experimental' | 'coming-soon' | 'unavailable' | 'unknown'
export type IntegrationCategory = 'coding-agent' | 'editor' | 'extension' | 'client'
export interface Integration {
  locales?: LocalePublication
  id: string
  slug: string
  name: string
  logo: string
  category: IntegrationCategory
  status: IntegrationStatus
  description: string
  compatibility: string
  supportedProviderIds: ProviderId[]
  supportedModelIds: string[]
  websiteUrl: string
  sourceUrl?: string
  verifiedAt?: string
  guideId?: string
  guideName?: string
  setupDocId?: string
  relatedDocIds: string[]
  indexable: boolean
}

export type DocCategory = 'start' | 'reference' | 'models' | 'billing' | 'help'
export interface DocPage {
  locales?: LocalePublication
  id: string
  slug: string
  category: DocCategory
  title: string
  description: string
  status: 'published' | 'draft'
  indexable: boolean
  updatedAt: string
}

export interface GuideContent {
  headings: { id: string; text: string; level: number }[]
  blocks: ({ kind: 'prose'; html: string } | { kind: 'code'; text: string; html: string; language: string })[]
  searchText: string
}
