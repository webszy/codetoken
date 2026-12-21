import test from 'node:test'
import assert from 'node:assert/strict'
import {
  budgetToTokens,
  priceAdvantage,
  readAmount,
  resolvePricing,
  scaleRate,
  tokenMultiplier,
  usageToCost,
} from '../app/lib/pricing.ts'
import { mockCatalog } from '../app/data/mock/catalog.ts'
import { catalogSource } from '../app/data/catalog-source.ts'
import { models } from '../app/data/models.ts'
import { pricing } from '../app/data/pricing.ts'

test('rate scaling preserves fractional prices, zero and unavailable rates', () => {
  assert.equal(scaleRate(0.4, 0.12), 0.048)
  assert.equal(scaleRate(0, 0.12), 0)
  assert.equal(scaleRate(undefined, 0.12), undefined)
  assert.equal(scaleRate(8, undefined), undefined)
  assert.equal(scaleRate(8, -1), undefined)
  assert.equal(scaleRate(Number.MAX_VALUE, 2), undefined)
})

function quote(overrides = {}) {
  return {
    id: 'test',
    modelId: 'model',
    scopeKey: 'standard',
    currency: 'USD',
    unit: '1M_TOKENS',
    basis: 'confirmed',
    official: { input: 4, output: 16 },
    ...overrides,
  }
}
const almost = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`)

test('0.15 multiplier gives 85% savings and 6.67× theoretical capacity', () => {
  const rates = resolvePricing(quote({ multiplier: 0.15 }))
  assert.deepEqual(rates.effective, { input: 0.6, output: 2.4 })
  const metrics = priceAdvantage(rates.uniformMultiplier)
  assert.equal(metrics.savings, 85)
  assert.equal(metrics.capacity.toFixed(2), '6.67')
})

test('uses a provider fallback, then a model multiplier, then per-category overrides', () => {
  assert.equal(resolvePricing(quote(), 0.5).effective.input, 2)
  const row = quote({ multiplier: 0.25, effectiveOverride: { output: 1.75 } })
  const rates = resolvePricing(row, 0.5)
  assert.deepEqual(rates.effective, { input: 1, output: 1.75 })
  assert.equal(rates.uniformMultiplier, null)
  assert.equal(tokenMultiplier(rates, 'output'), 1.75 / 16)
  assert.equal(resolvePricing(quote({ effectiveOverride: { input: 0.8, output: 0.4 } })).comparable, true)
})

test('counts uncached input, cache reads, both cache write durations and output separately', () => {
  const official = { input: 4, output: 16, cachedInput: 0.5, cacheWrite: 5, cacheWrite1h: 8 }
  const rates = resolvePricing(quote({ official, multiplier: 0.25, effectiveOverride: { cacheWrite: 0 } }))
  const result = usageToCost(rates, {
    input: 100_000,
    cachedInput: 600_000,
    cacheWrite: 200_000,
    cacheWrite1h: 100_000,
    output: 50_000,
  })
  almost(result.official, 3.3)
  almost(result.effective, 0.575)
  almost(result.savings, 2.725)
  almost(result.percent, (2.725 / 3.3) * 100)
})

test('zero usage is valid and has no defined savings percentage', () => {
  const rates = resolvePricing(quote({ multiplier: 0 }))
  assert.deepEqual(usageToCost(rates, { input: 0, output: 0 }), {
    official: 0,
    effective: 0,
    savings: 0,
    percent: null,
  })
  assert.equal(usageToCost(rates, { input: 10, output: 1 }).percent, 100)
  assert.equal(priceAdvantage(0).capacity, null)
  assert.equal(budgetToTokens(rates, 1, 50), null)
})

test('rejects negative, fractional, unsafe and nonfinite token counts', () => {
  const rates = resolvePricing(quote({ multiplier: 0.5 }))
  for (const invalid of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(usageToCost(rates, { input: invalid, output: 0 }), null)
    assert.equal(usageToCost(rates, { input: 1, output: 0, cachedInput: invalid }), null)
  }
  assert.equal(usageToCost(rates, { input: 1, output: 0, cacheWrite: 1 }), null)
  assert.equal(
    usageToCost(resolvePricing(quote({ multiplier: 1, official: { input: 1e308, output: 1 } })), {
      input: 1e9,
      output: 0,
    }),
    null,
  )
})

test('missing, pending, unavailable and malformed rates never get a default estimate', () => {
  for (const rates of [
    resolvePricing(),
    resolvePricing(quote()),
    resolvePricing(quote({ basis: 'pending', multiplier: 1 }), 1),
    resolvePricing(quote({ multiplier: 1 }), 1, false),
    resolvePricing(quote({ multiplier: NaN }), 1),
    resolvePricing(quote({ multiplier: 1, official: { input: -1, output: 1 } })),
    resolvePricing(quote({ multiplier: 1, effectiveOverride: { input: Infinity } })),
  ]) {
    assert.equal(rates.comparable, false)
    assert.equal(usageToCost(rates, { input: 0, output: 1 }), null)
    assert.equal(budgetToTokens(rates, 10, 50), null)
  }
})

test('only source-covered cache rates can participate in a comparison', () => {
  const row = quote({
    official: { input: 2, output: 4, cachedInput: 0.25 },
    multiplier: 0.5,
    multiplierKinds: ['input', 'output'],
  })
  const rates = resolvePricing(row)
  assert.equal(rates.effective.cachedInput, undefined)
  assert.equal(rates.uniformMultiplier, null)
  assert.equal(usageToCost(rates, { input: 0, output: 1, cachedInput: 500 }), null)
  assert.ok(usageToCost(rates, { input: 0, output: 1, cachedInput: 0 }))
})

test('handles input-only, output-only, fractional and mixed ratios', () => {
  const rates = resolvePricing(quote({ multiplier: 0.5 }))
  assert.equal(budgetToTokens(rates, 8, 100).total, 4_000_000)
  assert.equal(budgetToTokens(rates, 8, 0).total, 1_000_000)
  assert.deepEqual(budgetToTokens(rates, 5, 50), {
    total: 1_000_000,
    input: 500_000,
    output: 500_000,
    officialEquivalent: 500_000,
  })
  const mixed = budgetToTokens(rates, 12.75, 33.3)
  assert.equal(mixed.total, mixed.input + mixed.output)
  assert.ok(Math.abs(mixed.input / mixed.total - 0.333) < 0.00001)
})

test('inverts a usage cost with the same input/output ratio at both prices', () => {
  const rates = resolvePricing(quote({ official: { input: 3.25, output: 9.5 }, multiplier: 0.4 }))
  const result = usageToCost(rates, { input: 800_000, output: 200_000 })
  const capacity = budgetToTokens(rates, result.effective, 80)
  assert.deepEqual(capacity, {
    total: 1_000_000,
    input: 800_000,
    output: 200_000,
    officialEquivalent: 400_000,
  })
})

test('zero budget returns zero and invalid or unrepresentable budgets and ratios are rejected', () => {
  const rates = resolvePricing(quote({ multiplier: 1 }))
  assert.deepEqual(budgetToTokens(rates, 0, 80), { total: 0, input: 0, output: 0, officialEquivalent: 0 })
  for (const invalid of [-1, Infinity, NaN, Number.MAX_VALUE])
    assert.equal(budgetToTokens(rates, invalid, 50), null)
  for (const invalid of [-0.1, 100.1, Infinity, NaN]) assert.equal(budgetToTokens(rates, 10, invalid), null)
})

test('keeps empty and malformed fields distinct from explicit zero', () => {
  for (const raw of ['', ' ', 'Infinity', 'NaN', '-2', '3 USD', '0x10']) assert.equal(readAmount(raw), null)
  assert.equal(readAmount('0', true), 0)
  assert.equal(readAmount('.15'), 0.15)
  assert.equal(readAmount('1.1', true), null)
})

test('preview fixtures are linked and never activate a live comparison', () => {
  const ids = new Set(mockCatalog.models.map((model) => model.id))
  assert.equal(ids.size, mockCatalog.models.length)
  assert.equal(new Set(mockCatalog.pricing.map((row) => row.id)).size, mockCatalog.pricing.length)
  for (const row of mockCatalog.pricing) {
    const model = mockCatalog.models.find((item) => item.id === row.modelId)
    assert.ok(model)
    const multiplier = mockCatalog.providerTerms[model.providerId]?.defaultMultiplier
    assert.equal(resolvePricing(row, multiplier).comparable, false)
    assert.deepEqual(resolvePricing(row, multiplier).official, {})
    assert.equal(resolvePricing(row, multiplier, true, 'mock').comparable, true)
  }
  assert.equal(resolvePricing(quote({ multiplier: 0.15 }), undefined, true, 'mock').comparable, false)
})

test('the public model directory and pricing table use the same verified snapshot', () => {
  assert.equal(catalogSource.mode, 'live')
  assert.equal(models, catalogSource.models)
  assert.equal(pricing, catalogSource.pricing)
  assert.ok(models.every(model => model.specUrl && !model.id.startsWith('sample-')))
  for (const model of models.filter(model => !model.listingSourceUrl)) {
    assert.equal(model.status, 'unknown')
    assert.ok(model.release?.nativeId && model.release.sourceUrl)
    assert.equal(model.apiModelId, undefined)
  }
  assert.ok(pricing.every(quote => quote.basis !== 'mock' && quote.sourceUrl && quote.checkedAt))
})
