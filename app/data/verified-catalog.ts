import type { CatalogSource } from './catalog-source.ts'
import type { Model } from '../types/catalog.ts'
import type { ModelPricing, TokenPrices } from '../types/pricing.ts'
import { site } from './site.ts'

const checkedAt = '2026-12-02'
const openaiPricing = 'https://developers.openai.com/api/docs/pricing.md'
const claudePricing = 'https://platform.claude.com/docs/en/about-claude/pricing'
const listingSourceUrl = site.guideUrl

function gpt(version: string): Model {
  const slug = `gpt-${version.replace('.', '-')}`
  return {
    id: `openai-${slug}`,
    slug,
    providerId: 'openai',
    name: `GPT-${version}`,
    family: 'GPT',
    status: 'available',
    listingSourceUrl,
    apiModelId: `gpt-${version}`,
    specUrl: `https://developers.openai.com/api/docs/models/gpt-${version}`,
    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,
    nativeCapabilities: ['reasoning', 'vision', 'tools', 'streaming', 'structured-output'],
  }
}

function claude(family: 'Opus' | 'Sonnet', version: string): Model {
  const variant = `${family.toLowerCase()}-${version.replace('.', '-')}`
  return {
    id: `anthropic-${variant}`,
    slug: `claude-${variant}`,
    providerId: 'anthropic',
    name: `Claude ${family} ${version}`,
    family: `Claude ${family}`,
    status: 'available',
    listingSourceUrl,
    specUrl: `https://platform.claude.com/docs/en/models/${variant}/overview`,
    contextWindow: 1_000_000,
    maxOutputTokens: 128_000,
    nativeCapabilities: ['reasoning', 'vision'],
  }
}

const gpt55 = gpt('5.5')
const gpt54 = gpt('5.4')
const opus48 = claude('Opus', '4.8')
const opus47 = claude('Opus', '4.7')
const opus46 = claude('Opus', '4.6')
const sonnet5 = claude('Sonnet', '5')

// OpenAI publishes these rates. A CodeToken listing and gateway model ID are still unconfirmed.
export const homePricingModel = {
  id: 'openai-gpt-6-3-astra',
  slug: 'gpt-6-3-astra',
  providerId: 'openai',
  name: 'GPT-6.3 Astra',
  family: 'GPT',
  specUrl: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
  status: 'unknown',
  publish: false,
} satisfies Model

const astraPricing = {
  checkedAt: '2026-12-12',
  sourceUrl: homePricingModel.specUrl,
  notApplicable: ['cacheWrite', 'cacheWrite1h'],
} as const

function officialQuote(
  model: Model, scopeKey: string, official: TokenPrices,
  evidence?: Pick<ModelPricing, 'checkedAt' | 'sourceUrl' | 'notApplicable'>,
): ModelPricing {
  return {
    id: `${model.id}-${scopeKey}`,
    modelId: model.id,
    scopeKey,
    currency: 'USD',
    unit: '1M_TOKENS',
    official,
    basis: 'pending',
    checkedAt,
    sourceUrl: model.providerId === 'openai' ? openaiPricing : claudePricing,
    notApplicable: model.providerId === 'openai'
      ? ['cacheWrite', 'cacheWrite1h', 'cacheWrite30m', 'cacheWrite12h']
      : ['cacheWrite30m', 'cacheWrite12h'],
    ...evidence,
  }
}

const opusRates = { input: 5, output: 25, cachedInput: 0.5, cacheWrite: 6.25, cacheWrite1h: 10 }

export const verifiedCatalog: CatalogSource = {
  mode: 'live',
  updatedAt: astraPricing.checkedAt,
  providerTerms: {
    openai: { status: 'available', gatewaySourceUrl: listingSourceUrl },
    anthropic: { status: 'available', gatewaySourceUrl: listingSourceUrl },
    deepseek: { status: 'unknown' },
  },
  models: [gpt55, opus48, gpt54, sonnet5, opus47, opus46, homePricingModel],
  pricing: [
    {
      ...officialQuote(gpt55, 'standard-gpt', { input: 5, output: 30, cachedInput: 0.5 }),
      publishedMix: {
        inputShare: 0.8,
        cacheHitShare: 0.9,
        multiplier: 0.15,
        sourceUrl: `${site.url}/#pricing`,
      },
    },
    officialQuote(gpt55, 'long-gpt', { input: 10, output: 45, cachedInput: 1 }),
    officialQuote(gpt54, 'standard-gpt', { input: 2.5, output: 15, cachedInput: 0.25 }),
    officialQuote(gpt54, 'long-gpt', { input: 5, output: 22.5, cachedInput: 0.5 }),
    ...[opus48, opus47, opus46].map((model) => officialQuote(model, 'standard-claude', opusRates)),
    officialQuote(sonnet5, 'standard-claude', {
      input: 2,
      output: 10,
      cachedInput: 0.2,
      cacheWrite: 2.5,
      cacheWrite1h: 4,
    }),
    officialQuote(homePricingModel, 'astra-short', {
      input: 8, output: 40, cachedInput: 0.4, cacheWrite30m: 10, cacheWrite12h: 20,
    }, astraPricing),
    officialQuote(homePricingModel, 'astra-long', {
      input: 16, output: 60, cachedInput: 0.8, cacheWrite30m: 20, cacheWrite12h: 40,
    }, astraPricing),
  ],
}
