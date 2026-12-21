import type { CatalogSource } from './catalog-source.ts'
import type { Capability, Model } from '../types/catalog.ts'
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

const releaseCheckedAt = '2026-12-20'
const openaiChanges = 'https://developers.openai.com/api/docs/changelog'
const openaiRates = 'https://developers.openai.com/api/docs/pricing'
const claudeChanges = 'https://platform.claude.com/docs/en/release-notes/overview'

// A provider release is independent of a CodeToken listing and request ID.
function openaiRelease(
  name: string,
  date: string,
  kind: 'text' | 'image' | 'live' | 'rosalind' = 'text',
  extra: Capability[] = [],
): Model {
  const nativeId = name.toLowerCase().replaceAll(' ', '-')
  const slug = nativeId.replaceAll('.', '-')
  return {
    id: `openai-${slug}`, slug, name, providerId: 'openai', status: 'unknown',
    family: kind === 'image' ? 'GPT-Image' : kind === 'live' ? 'GPT-Live' : 'GPT',
    release: { nativeId, date, sourceUrl: openaiChanges },
    specUrl: kind === 'rosalind' ? openaiRates : `https://developers.openai.com/api/docs/models/${nativeId}`,
    ...(kind === 'text' && { contextWindow: 1_050_000, maxOutputTokens: 128_000 }),
    nativeCapabilities: kind === 'image' ? ['vision', 'image-generation']
      : kind === 'live' ? ['voice', ...extra]
      : kind === 'rosalind' ? ['reasoning', 'tools']
      : ['reasoning', 'vision', 'tools', 'streaming', 'structured-output', ...extra],
  }
}

function claudeRelease(family: string, version: string, date: string): Model {
  const variant = `${family.toLowerCase()}-${version.replace('.', '-')}`
  const slug = `claude-${variant}`
  return {
    id: `anthropic-${variant}`, slug, providerId: 'anthropic', name: `Claude ${family} ${version}`,
    family: `Claude ${family}`, status: 'unknown',
    release: { nativeId: slug, date, sourceUrl: claudeChanges },
    specUrl: `https://platform.claude.com/docs/en/models/${variant}/overview`,
    contextWindow: 1_000_000, maxOutputTokens: 128_000, nativeCapabilities: ['reasoning', 'vision'],
  }
}

const live12 = openaiRelease('GPT-Live-1.2', '2026-12-18', 'live', ['video-input'])
export const homePricingModel = openaiRelease('GPT-6.3 Astra', '2026-12-11', 'text', ['audio-input'])
// Homepage comparison only. Keep provisional rates out of confirmed gateway pricing.
export const homePricingEstimateMultiplier = 0.12
const live11 = openaiRelease('GPT-Live-1.1', '2026-11-19', 'live')
const astra62 = openaiRelease('GPT-6.2 Astra', '2026-11-17')
const sol62 = openaiRelease('GPT-6.2 Sol', '2026-11-17')
const fable52 = claudeRelease('Fable', '5.2', '2026-11-09')
const mythos52 = claudeRelease('Mythos', '5.2', '2026-11-09')
const cyber = openaiRelease('GPT-6 Cyber', '2026-11-05')
const sunburst = openaiRelease('GPT-Image-2.6 Sunburst', '2026-11-04', 'image')
const flare = openaiRelease('GPT-Image-2.6 Flare', '2026-11-04', 'image')
const rosalind = openaiRelease('GPT-6 Rosalind', '2026-10-30', 'rosalind')
const terra = openaiRelease('GPT-6.1 Terra', '2026-10-26')
const haiku55 = claudeRelease('Haiku', '5.5', '2026-10-07')
const sol61 = openaiRelease('GPT-6.1 Sol', '2026-09-29')
const sonnet55 = claudeRelease('Sonnet', '5.5', '2026-09-28')
const sol = openaiRelease('GPT-6 Sol', '2026-09-22')
const luna = openaiRelease('GPT-6 Luna', '2026-09-22')
const opus55 = claudeRelease('Opus', '5.5', '2026-09-22')

const releases = [
  live12, homePricingModel, live11, astra62, sol62, fable52, mythos52, cyber, sunburst, flare,
  rosalind, terra, haiku55, sol61, sonnet55, sol, luna, opus55,
]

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

// OpenAI Standard doubles input and cache rates above 272K and charges 1.5× for output.
function gpt6Rates(model: Model, input: number, output: number, cachedInput: number) {
  return ['astra-short', 'astra-long'].map((scope, index) => {
    const factor = index === 0 ? 1 : 2
    return officialQuote(model, scope, {
      input: input * factor, output: output * (index === 0 ? 1 : 1.5), cachedInput: cachedInput * factor,
      cacheWrite30m: input * factor * 1.25, cacheWrite12h: input * factor * 2.5,
    }, {
      checkedAt: releaseCheckedAt, sourceUrl: model.specUrl, notApplicable: ['cacheWrite', 'cacheWrite1h'],
    })
  })
}

function claudeRates(model: Model, input: number, output: number, cachedInput: number, scope = 'standard-claude') {
  return officialQuote(model, scope, {
    input, output, cachedInput, cacheWrite: input * 1.25, cacheWrite1h: input * 2,
  }, { checkedAt: releaseCheckedAt, sourceUrl: claudePricing })
}

function mediaQuote(model: Model, media: NonNullable<ModelPricing['media']>): ModelPricing {
  return {
    ...officialQuote(model, media.kind, {}, { checkedAt: releaseCheckedAt, sourceUrl: model.specUrl }),
    calculation: 'nonlinear', unit: media.kind === 'live' ? 'MINUTE' : '1M_TOKENS', media,
  }
}

const releasePricing: ModelPricing[] = [
  ...[homePricingModel, astra62].flatMap(model => gpt6Rates(model, 8, 40, 0.4)),
  ...[sol62, sol61].flatMap(model => gpt6Rates(model, 2, 10, 0.1)),
  ...gpt6Rates(sol, 2, 10, 0.2),
  ...gpt6Rates(luna, 0.1, 0.5, 0.01),
  ...gpt6Rates(terra, 1, 5, 0.05),
  ...gpt6Rates(cyber, 20, 100, 2),
  ...gpt6Rates(rosalind, 10, 50, 1),
  ...[fable52, mythos52].map(model => claudeRates(model, 8, 40, 0.2)),
  claudeRates(opus55, 4, 20, 0.2),
  claudeRates(sonnet55, 2, 10, 0.1),
  claudeRates(haiku55, 0.1, 0.5, 0.01, 'haiku-short'),
  claudeRates(haiku55, 0.5, 2.5, 0.05, 'haiku-long'),
  mediaQuote(live11, { kind: 'live', audio: 0.05, standby: 0.02 }),
  mediaQuote(live12, { kind: 'live', audio: 0.05, video: 0.07, standby: 0.02 }),
  ...[sunburst, flare].map(model => mediaQuote(model, {
    kind: 'image', textInput: 5, cachedText: 1.25, imageInput: 8, cachedImage: 2, imageOutput: 30,
  })),
]

const opusRates = { input: 5, output: 25, cachedInput: 0.5, cacheWrite: 6.25, cacheWrite1h: 10 }

export const verifiedCatalog: CatalogSource = {
  mode: 'live',
  updatedAt: releaseCheckedAt,
  providerTerms: {
    openai: { status: 'available', gatewaySourceUrl: listingSourceUrl },
    anthropic: { status: 'available', gatewaySourceUrl: listingSourceUrl },
    deepseek: { status: 'unknown' },
  },
  models: [gpt55, opus48, gpt54, sonnet5, opus47, opus46, ...releases],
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
    ...releasePricing,
  ],
}
