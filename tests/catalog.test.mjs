import { getIndexableRoutes } from '../app/lib/publication.ts'
import { developerPages } from '../app/copy/developer.en.ts'
import { statusSeo } from '../app/copy/status.en.ts'
import { docPath, docSeo, getIndexableDocs, getIndexableIntegrations, integrationPath, integrationSeo } from '../app/lib/developer-directory.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogSource } from '../app/data/catalog-source.ts'
import { homePricingModel } from '../app/data/verified-catalog.ts'
import { site } from '../app/data/site.ts'
import { modelText, pages, providerText } from '../app/copy/catalog.en.ts'
import {
  catalog,
  getEffectivePricing,
  getModelBySlug,
  getModelPricing,
  getModels,
  getModelsByProvider,
  getProviderBySlug,
  getProviderPricingSummary,
  getProviders,
  getRelatedModels,
  isPublishableModel,
  modelPath,
  providerPath,
  validateCatalog,
} from '../app/lib/catalog.ts'
import { filterCatalog } from '../app/lib/catalog-filters.ts'
import { formatNumber, formatUsd } from '../app/lib/format.ts'
import { publishedMixCost, resolvePricing, tokenMultiplier, usageToCost } from '../app/lib/pricing.ts'
import { homeCrumb, pageMetadata, pageSchema } from '../app/lib/seo.ts'

const defaults = { q: '', provider: 'all', availability: 'all', capability: 'all', sort: 'catalog' }
const brands = getProviders()
const queries = (change, rows = catalog) => filterCatalog(rows, { ...defaults, ...change })

test('published models have stable foreign keys, unique public pages and source-backed content', () => {
  validateCatalog(catalogSource, brands)
  assert.ok(getModels().length > 0)
  for (const model of getModels()) {
    assert.equal(getModelBySlug(model.slug), model)
    assert.ok(getModelsByProvider(model.providerId).includes(model))
    assert.deepEqual(
      getEffectivePricing(model.id).map((r) => r.quote),
      getModelPricing(model.id),
    )
    assert.ok(
      getRelatedModels(model).every(
        (m) => m.id !== model.id && m.providerId === model.providerId && m.status === 'available',
      ),
    )
  }
  assert.equal(getModelBySlug('gpt-5.5'), undefined)
  assert.equal(getModelBySlug('sample-gpt'), undefined)
  assert.equal(getProviderBySlug('missing'), undefined)
  assert.equal(isPublishableModel({ ...getModels()[0], publish: false }), false)
  assert.equal(isPublishableModel({ ...getModels()[0], id: 'no-copy' }), false)
  for (const p of brands) {
    const summary = getProviderPricingSummary(p.id)
    assert.equal(
      summary.availableCount,
      getModelsByProvider(p.id).filter((m) => p.status === 'available' && m.status === 'available').length,
    )
  }
})

test('registry validation rejects collisions, broken relations, invalid prices, mixed fixtures and missing evidence', () => {
  const invalid = (change, pattern) => {
    const source = structuredClone(catalogSource)
    const providers = structuredClone(brands)
    change(source, providers)
    assert.throws(() => validateCatalog(source, providers), pattern)
  }
  invalid((s, p) => {
    p[1].slug = p[0].slug
  }, /provider slug/)
  invalid((s, p) => {
    p[1].id = p[0].id
  }, /provider ID/)
  invalid((s) => {
    s.models[1].id = s.models[0].id
  }, /model ID/)
  invalid((s) => {
    s.models[1].slug = s.models[0].slug
  }, /model slug/)
  invalid((s) => {
    s.models[0].providerId = 'missing'
  }, /Invalid model/)
  invalid((s) => {
    s.models[0].listingSourceUrl = ''
  }, /documented/)
  invalid((s) => {
    s.models.find(m => m.release).apiModelId = 'unverified'
  }, /provider release/)
  invalid((s) => {
    s.models.find(m => m.release).release.date = '2027-01-01'
  }, /provider release/)
  invalid((s) => {
    s.pricing.find(q => q.media).calculation = 'linear'
  }, /media rates/)
  invalid((s) => {
    s.pricing[0].modelId = 'missing'
  }, /Invalid pricing tier/)
  invalid((s) => {
    s.pricing[0].basis = 'mock'
  }, /pricing evidence/)
  invalid((s) => {
    s.pricing[0].official.input = -1
  }, /Invalid input rate/)
  invalid((s) => {
    s.pricing[0].effectiveOverride = { output: Infinity }
  }, /Invalid output rate/)
  invalid((s) => {
    s.pricing[0].multiplier = NaN
  }, /Invalid multiplier/)
  invalid((s) => {
    s.pricing[0].checkedAt = '2026-02-30'
  }, /pricing evidence/)
  invalid((s) => {
    s.pricing[0].sourceUrl = 'unverified'
  }, /pricing evidence/)
  invalid((s) => {
    s.pricing[0].basis = 'confirmed'
    s.pricing[0].multiplier = 0.15
  }, /gateway pricing source/)
  invalid((s) => {
    s.pricing[0].publishedMix.cacheHitShare = 2
  }, /published mix/)
})

test('search, native capabilities, provider and availability combine without mutating the registry', () => {
  const before = catalog.map((r) => r.id)
  const matches = queries({
    provider: 'openai',
    q: '  GpT-5.5 ',
    capability: 'tools',
    availability: 'available',
  })
  assert.ok(matches.length > 0)
  assert.ok(matches.every((r) => r.model.apiModelId === 'gpt-5.5'))
  assert.deepEqual(queries({ provider: 'deepseek', q: 'anything' }), [])
  assert.deepEqual(queries({ availability: 'coming-soon' }), [])
  const coming = { ...catalog[0], model: { ...catalog[0].model, status: 'coming-soon' } }
  assert.equal(queries({ availability: 'coming-soon' }, [coming]).length, 1)
  assert.equal(queries({ availability: 'available' }, [coming]).length, 0)
  const pendingProvider = { ...catalog[0], provider: { ...catalog[0].provider, status: 'unknown' } }
  assert.equal(queries({ availability: 'unknown' }, [pendingProvider]).length, 1)
  assert.equal(queries({ availability: 'available' }, [pendingProvider]).length, 0)
  assert.deepEqual(
    catalog.map((r) => r.id),
    before,
  )
})

test('small rates and distinct small multipliers retain precision and explicit zero formats as money', () => {
  assert.equal(formatUsd(0, 'en-US'), '$0.00')
  assert.equal(formatUsd(undefined, 'en-US'), '—')
  assert.equal(formatNumber(0.000001, 4, 'en-US'), '0.000001')
  assert.equal(formatNumber(0.15, 3, 'de-DE'), '0,15')
  const rates = resolvePricing({
    ...catalog[0].quote,
    basis: 'confirmed',
    official: { input: 1, output: 1 },
    multipliers: { input: 1e-18, output: 2e-18 },
  })
  assert.equal(rates.uniformMultiplier, null)
})

test('numeric sorting keeps zero and unknown distinct in both directions and compares only eligible multipliers', () => {
  function row(id, input, output, comparisonGroup) {
    const quote = {
      ...catalog[0].quote,
      id,
      basis: 'confirmed',
      official: { input: 2, output: 3 },
      comparisonGroup,
      effectiveOverride: { input, output },
    }
    return { ...catalog[0], id, quote, rates: resolvePricing(quote) }
  }
  const rows = [
    row('unknown', undefined, undefined),
    row('other-tier', 0.01, 4),
    row('one', 1.5, 3, 'standard'),
    row('zero', 0, 1, 'standard'),
  ]
  const ids = (sort) => queries({ sort }, rows).map((r) => r.id)
  assert.deepEqual(ids('input-asc'), ['zero', 'other-tier', 'one', 'unknown'])
  assert.deepEqual(ids('input-desc'), ['one', 'other-tier', 'zero', 'unknown'])
  assert.deepEqual(ids('output-desc'), ['other-tier', 'one', 'zero', 'unknown'])
  assert.deepEqual(ids('multiplier-asc'), ['zero', 'one', 'unknown', 'other-tier'])
})

test('calculator and tables resolve the same category rates including zero, overrides and inapplicable cache writes', () => {
  const q = {
    ...catalog[0].quote,
    basis: 'confirmed',
    multiplier: 0.5,
    multipliers: { output: 0.25 },
    effectiveOverride: { cachedInput: 0 },
  }
  const r = resolvePricing(q, 0.9)
  assert.equal(r.uniformMultiplier, null)
  assert.equal(tokenMultiplier(r, 'output'), 0.25)
  assert.equal(r.effective.cachedInput, 0)
  assert.equal(r.effective.cacheWrite, undefined)
  const usage = usageToCost(r, { input: 1_000_000, output: 1_000_000, cachedInput: 1_000_000 })
  assert.equal(usage.effective, r.effective.input + r.effective.output + r.effective.cachedInput)
  assert.equal(usage.percent, ((usage.official - usage.effective) / usage.official) * 100)
  assert.equal(tokenMultiplier(resolvePricing({ ...q, official: { input: 0, output: 3 } }), 'input'), null)
})

test('the dated GPT example scales only its fixed mix and supplies no gateway unit rates', () => {
  const row = catalog.find((r) => r.quote?.publishedMix)
  const result = publishedMixCost(row.quote, 1_000_000)
  assert.equal(result.official.toFixed(2), '6.76')
  assert.equal(result.effective.toFixed(3), '1.014')
  assert.deepEqual(row.rates.effective, {})
  assert.equal(usageToCost(row.rates, { input: 20, output: 1 }), null)
  assert.equal(publishedMixCost(row.quote, -1), null)
  assert.equal(publishedMixCost({ ...row.quote, publishedMix: undefined }, 1), null)
  assert.deepEqual(publishedMixCost(row.quote, 0), { official: 0, effective: 0, savings: 0 })
})

test('both GPT context tiers resolve their own official cache-read rate', () => {
  for (const [slug, standard, long] of [['gpt-5-5', 0.5, 1], ['gpt-5-4', 0.25, 0.5]]) {
    const rows = getEffectivePricing(getModelBySlug(slug).id)
    assert.equal(rows.find(row => row.quote.scopeKey === 'standard-gpt').rates.official.cachedInput, standard)
    assert.equal(rows.find(row => row.quote.scopeKey === 'long-gpt').rates.official.cachedInput, long)
  }
})

test('Astra retains its official cache-write windows without publishing a gateway model or discount', () => {
  assert.equal(getModelBySlug(homePricingModel.slug), homePricingModel)
  const quotes = getModelPricing(homePricingModel.id)
  assert.deepEqual(quotes.map(quote => quote.scopeKey), ['astra-short', 'astra-long'])
  assert.deepEqual(quotes.map(quote => {
    const rates = resolvePricing(quote)
    assert.deepEqual(rates.effective, {})
    assert.equal(quote.publishedMix, undefined)
    assert.equal(rates.official.cacheWrite, undefined)
    assert.equal(rates.official.cacheWrite1h, undefined)
    return [rates.official.cacheWrite30m, rates.official.cacheWrite12h]
  }), [[10, 20], [20, 40]])
})

test('SEO and sitemap include each publication once and omit query states, mock IDs and translation placeholders', () => {
  const routes = getIndexableRoutes('en')
  assert.deepEqual(
    new Set(routes),
    new Set([
      '/',
      '/providers',
      '/models',
      '/pricing', '/integrations', '/calculator', '/docs', '/status',
      ...getIndexableIntegrations().map(integrationPath),
      ...getIndexableDocs().map(docPath),
      ...brands.map(providerPath),
      ...getModels().map(modelPath),
    ]),
  )
  assert.equal(new Set(routes).size, routes.length)
  assert.ok(routes.every((path) => path.startsWith('/') && !/[?#]/.test(path) && !path.startsWith('/zh')))
  const titles = [
    site, statusSeo,
    ...Object.values(pages), ...Object.values(developerPages),
    ...getIndexableDocs().map(d => docSeo(d)), ...getIndexableIntegrations().map(t => integrationSeo(t)),
    ...Object.values(providerText).map((t) => t.seo),
    ...getModels().map((m) => modelText[m.id].seo),
  ]
  assert.equal(new Set(titles.map((t) => t.title)).size, routes.length)
  assert.equal(new Set(titles.map((t) => t.description)).size, routes.length)
  const seo = pageMetadata(pages.pricing, '/pricing?provider=deepseek#rates')
  assert.equal(seo.canonical, `${site.url}/pricing`)
  assert.equal(seo.meta.ogUrl, seo.canonical)
  assert.match(seo.meta.robots, /noindex/)
  const crumbs = [homeCrumb, { name: 'Models', path: '/models' }]
  const graph = pageSchema(
    crumbs,
    getModels().map((m) => ({ name: m.name, path: modelPath(m) })),
  )['@graph']
  assert.equal(graph[0].itemListElement.at(-1).item, `${site.url}/models`)
  assert.equal(graph[1].itemListElement.length, getModels().length)
})

test('autumn 2026 releases are searchable by native ID without implying gateway access', () => {
  const recent = getModels().filter(m => m.release && m.release.date >= '2026-09-20' && m.release.date <= '2026-12-20')
  assert.equal(recent.filter(m => m.providerId === 'openai').length, 13)
  assert.equal(recent.filter(m => m.providerId === 'anthropic').length, 5)
  assert.equal(new Set(queries({ availability: 'available' }).map(r => r.model.id)).size, 6)
  for (const model of recent) {
    assert.ok(queries({ q: model.release.nativeId }).some(r => r.model === model))
    assert.equal(model.status, 'unknown')
    assert.equal(model.apiModelId, undefined)
    assert.ok(getModelPricing(model.id).length > 0)
    for (const row of getEffectivePricing(model.id)) {
      assert.deepEqual(row.rates.effective, {})
      assert.equal(row.rates.comparable, false)
    }
  }
})

test('Haiku has two price tiers and media charges cannot be estimated as text tokens', () => {
  const tiers = getModelPricing('anthropic-haiku-5-5')
  assert.deepEqual(tiers.map(q => [q.scopeKey, q.official.input, q.official.output]), [
    ['haiku-short', 0.1, 0.5], ['haiku-long', 0.5, 2.5],
  ])
  const media = catalog.filter(row => row.quote?.media)
  assert.equal(media.length, 4)
  for (const { rates, quote } of media) {
    assert.equal(quote.unit, quote.media.kind === 'live' ? 'MINUTE' : '1M_TOKENS')
    assert.equal(rates.linear, false)
    assert.equal(usageToCost(rates, { input: 1000, output: 500 }), null)
  }
})
