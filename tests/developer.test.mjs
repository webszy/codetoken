import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { effectScope, nextTick, shallowRef } from 'vue'
import { useCalculatorAmounts } from '../app/composables/useCalculatorAmounts.ts'
import { compileGuide, loadGuideLibrary } from '../build/guide-content.ts'
import { docs } from '../app/data/docs.ts'
import { integrations } from '../app/data/integrations.ts'
import { clientEndpoints, site } from '../app/data/site.ts'
import { catalog, getModels, getProviders } from '../app/lib/catalog.ts'
import {
  getDocBySlug,
  getIndexableDocs,
  getPublishedDocs,
  getIndexableIntegrations,
  getIntegrationBySlug,
  filterIntegrations,
  validateDeveloperDirectory,
} from '../app/lib/developer-directory.ts'
import { calculatorSelection, displayCount, readTokenCount } from '../app/lib/calculator.ts'
import {
  budgetToTokens,
  estimateBudget,
  estimateUsage,
  publishedMixBudget,
  publishedMixCost,
  resolvePricing,
  usageToCost,
} from '../app/lib/pricing.ts'

const library = loadGuideLibrary(fileURLToPath(new URL('../content/en/', import.meta.url)))
const sourceQuote = catalog[0].quote
const quote = (extra = {}) => ({
  ...sourceQuote,
  basis: 'confirmed',
  official: { input: 2, output: 8, cachedInput: 0.5 },
  multiplier: 0.5,
  ...extra,
})

test('switching pricing tiers keeps the workload and clears only unsupported cache fields', async t => {
  const rowFor = (slug, tier) => catalog.find(row => row.model.slug === slug && row.quote.scopeKey === tier)
  const standard = rowFor('gpt-5-5', 'standard-gpt')
  const long = rowFor('gpt-5-5', 'long-gpt')
  const rates = shallowRef(standard.rates)
  const selection = calculatorSelection({ model: 'gpt-5-5', unit: 'M', input: '0', output: '0', cachedInput: '1', cacheWrite: '3' })
  const scope = effectScope()
  t.after(() => scope.stop())
  const { amounts, fields } = scope.run(() => useCalculatorAmounts(selection.amounts, () => rates.value))
  const cost = () => estimateUsage(rates.value, Object.fromEntries(fields.value.map(kind =>
    [kind, readTokenCount(amounts[kind], selection.unit)],
  ))).official.total

  assert.equal(amounts.cacheWrite, '0')
  assert.equal(cost(), 0.5)
  rates.value = long.rates
  await nextTick()
  assert.equal(amounts.cachedInput, '1')
  assert.equal(cost(), 1)
  rates.value = rowFor('claude-opus-4-8', 'standard-claude').rates
  await nextTick()
  amounts.cacheWrite = '2'
  amounts.cacheWrite1h = '3'
  rates.value = standard.rates
  await nextTick()
  assert.equal(amounts.cacheWrite, '0')
  assert.equal(amounts.cacheWrite1h, '0')
  assert.equal(cost(), 0.5)
})

test('only verified complete clients get setup pages, with explicit model and provider associations', () => {
  validateDeveloperDirectory(integrations, docs, getModels(), getProviders())
  assert.deepEqual(
    getIndexableIntegrations().map((t) => t.slug),
    ['codex', 'cherry-studio'],
  )
  assert.equal(getIntegrationBySlug('claude-code'), undefined)
  assert.equal(getIntegrationBySlug('openai-sdk'), undefined)
  assert.deepEqual(getIntegrationBySlug('cherry-studio').supportedModelIds, [])
  assert.deepEqual(
    filterIntegrations(' CoD ', 'coding-agent', 'openai', 'supported').map((t) => t.id),
    ['codex'],
  )
  assert.equal(filterIntegrations('', '', 'anthropic', 'supported').length, 0)
  assert.deepEqual(filterIntegrations('', '', '', 'unavailable').map(t => t.id), ['gemini', 'antigravity'])
  for (const id of ['deepseek-harness', 'hermes-agent']) {
    const tool = integrations.find(t => t.id === id)
    assert.equal(tool.status, 'documented')
    assert.equal(tool.setupDocId, id)
    assert.equal(getDocBySlug(id).id, id)
    assert.equal(getIntegrationBySlug(id), undefined)
    assert.deepEqual(tool.supportedModelIds, [])
    assert.deepEqual(tool.supportedProviderIds, [])
  }
  assert.deepEqual(filterIntegrations('SDK', '', '', ''), [])
  assert.equal(filterIntegrations('Codex App', '', '', '')[0].setupDocId, 'codex-app')
  assert.equal(filterIntegrations('Codex CLI', '', '', '')[0].guideId, 'codex')
  assert.equal(filterIntegrations('Claude', '', '', 'documented')[0].setupDocId, 'claude-code')
  const invalid = (edit, pattern) => {
    const tools = structuredClone(integrations)
    const articles = structuredClone(docs)
    edit(tools, articles)
    assert.throws(() => validateDeveloperDirectory(tools, articles, getModels(), getProviders()), pattern)
  }
  invalid((t) => {
    t[0].slug = t[1].slug
  }, /slug/)
  invalid((t) => {
    t[0].id = t[1].id
  }, /id/)
  invalid((t) => {
    t[0].supportedModelIds.push('anthropic-opus-4-8')
  }, /compatibility/)
  invalid((t) => {
    t[0].supportedProviderIds.push('missing')
  }, /compatibility/)
  invalid((_, a) => {
    a.find((d) => d.id === 'authentication').status = 'draft'
  }, /Unpublished/)
  invalid((t) => {
    t[1].setupDocId = 'missing'
  }, /Unpublished setup/)
  invalid((_, a) => {
    a.find(d => d.id === 'codex-app').status = 'draft'
  }, /Unpublished setup/)
  invalid((t) => {
    t[0].guideId = undefined
  }, /verified/)
  invalid((t) => {
    t[0].verifiedAt = '2026-02-30'
  }, /verified/)
})

test('publication and indexability are separate, and only published local guides are compiled', () => {
  const records = [
    { ...docs[0], status: 'draft' },
    { ...docs[1], indexable: false },
  ]
  assert.deepEqual(getPublishedDocs(records), [records[1]])
  assert.deepEqual(getIndexableDocs(records), [])
  assert.equal(getDocBySlug('billing/pricing').id, 'pricing')
  assert.equal(getDocBySlug('pricing'), undefined)
  assert.equal(getDocBySlug('billing/missing'), undefined)
  assert.deepEqual(
    Object.keys(library).sort(),
    [
      ...getPublishedDocs().map((d) => `docs/${d.id}`),
      ...getIndexableIntegrations().map((t) => `integrations/${t.guideId}`),
    ].sort(),
  )
  assert.ok(library['docs/troubleshooting'].searchText.includes('empty model list'))
})

test('custom API guides use protocol-specific base URLs and manual provider setup in both languages', () => {
  assert.deepEqual(clientEndpoints.codex, { mode: 'custom', baseUrl: site.gatewayOrigin + '/v1' })
  assert.deepEqual(clientEndpoints['claude-code'], { mode: 'custom', baseUrl: site.gatewayOrigin })
  const chinese = loadGuideLibrary(fileURLToPath(new URL('../content/zh/', import.meta.url)))
  for (const guides of [library, chinese]) {
    const codex = guides['docs/codex-app']
    const claude = guides['docs/claude-code']
    for (const guide of [codex, claude]) {
      assert.match(guide.searchText, /cc switch/)
      assert.match(guide.searchText, /magpie/)
      assert.match(guide.searchText, /custom|自定义/)
      assert.doesNotMatch(guide.searchText, /\bimport\b|导入/i)
    }
    const snippet = (guide, language) => guide.blocks.find(b => b.kind === 'code' && b.language === language).text
    assert.equal(JSON.parse(snippet(codex, 'json')).OPENAI_API_KEY, 'YOUR_API_KEY')
    const toml = snippet(codex, 'toml')
    assert.ok(toml.includes(`base_url = "${clientEndpoints.codex.baseUrl}"`))
    assert.match(toml, /wire_api = "responses"/)
    const { env } = JSON.parse(snippet(claude, 'json'))
    assert.equal(env.ANTHROPIC_BASE_URL, clientEndpoints['claude-code'].baseUrl)
    assert.equal(env.ANTHROPIC_AUTH_TOKEN, 'YOUR_API_KEY')
    assert.equal(env.ANTHROPIC_API_KEY, undefined)
  }
})

test('Harness and Hermes guides distinguish direct endpoints, local routing and session commands', () => {
  const chinese = loadGuideLibrary(fileURLToPath(new URL('../content/zh/', import.meta.url)))
  for (const guides of [library, chinese]) {
    const harness = guides['docs/deepseek-harness']
    const hermes = guides['docs/hermes-agent']
    const code = guide => guide.blocks.filter(b => b.kind === 'code').map(b => b.text)
    assert.match(code(harness)[0], /^dsh plugin --profile web add github:MarvekG\/deepseek-harness-model-config\ndsh web$/)
    assert.ok(harness.searchText.includes(clientEndpoints['deepseek-harness'].baseUrl))
    assert.ok(code(harness).includes(clientEndpoints.magpie.baseUrl))
    assert.match(harness.searchText, /magpie (gateway key|网关密钥)/)
    const [wizard, url, config, start] = code(hermes)
    assert.equal(wizard, 'hermes model')
    assert.equal(url, clientEndpoints['hermes-agent'].baseUrl)
    assert.ok(config.includes(`base_url: "${url}"`))
    assert.match(config, /provider: custom/)
    assert.match(config, /key_env: CODETOKEN_API_KEY/)
    assert.equal(start, 'hermes')
    assert.match(hermes.searchText, /custom endpoint/)
    assert.match(hermes.searchText, /\/model/)
  }
})

test('client examples use the platform URL, exact Cherry host and placeholder key', () => {
  assert.equal(site.platformUrl, 'https://api.codetoken.cloud')
  assert.equal(new URL(site.gatewayOrigin).origin, site.gatewayOrigin)
  assert.equal(clientEndpoints['cherry-studio'].baseUrl, 'https://api.codetoken.cloud')
  assert.deepEqual(
    library['integrations/cherry-studio'].blocks.filter((b) => b.kind === 'code').map((b) => b.text),
    [clientEndpoints['cherry-studio'].baseUrl],
  )
  assert.ok(
    library['integrations/codex'].blocks.some(
      (b) => b.kind === 'code' && b.text.includes('codex exec --model gpt-5.5'),
    ),
  )
  assert.equal(library['docs/authentication'].blocks.find((b) => b.kind === 'code').text, 'YOUR_API_KEY')
})

test('Markdown escapes raw markup, preserves code for copying and supports the maintained highlighting languages', () => {
  const samples = {
    shell: 'echo "hi"',
    json: '{"x": 1}',
    toml: 'key = "value"',
    yaml: 'key: true',
    javascript: 'const item = 1',
    typescript: 'const item: number = 1',
    python: 'def run(): pass',
  }
  for (const [language, text] of Object.entries(samples)) {
    const guide = compileGuide(
      `## Sample\n\n<script>example</script>\n\n[invalid](javascript:alert)\n\n\`\`\`${language}\n${text}\n\`\`\``,
    )
    assert.equal(guide.headings[0].id, 'sample')
    assert.doesNotMatch(guide.blocks[0].html, /<script>|href="javascript:/i)
    assert.equal(guide.blocks.at(-1).text, text)
    assert.match(guide.blocks.at(-1).html, /hljs-/)
  }
  assert.throws(() => compileGuide('## Only a heading'), /Missing guide content/)
  assert.throws(() => compileGuide('## Test\n\n{{unknown}}'), /Unknown guide value/)
})

test('calculator query validates scalar fields and resolves slugs, precedence, empty providers and mode', () => {
  const selection = calculatorSelection({
    model: 'claude-opus-4-7',
    provider: 'openai',
    mode: 'budget',
    budget: '20.15',
    key: 'ignored',
  })
  assert.equal(selection.providerId, 'anthropic')
  assert.match(selection.rowId, /opus-4-7/)
  assert.equal(selection.mode, 'budget')
  assert.equal(selection.budget, '20.15')
  assert.ok(!('key' in selection))
  assert.equal(calculatorSelection({ model: 'missing', provider: 'deepseek' }).rowId, '')
  for (const invalid of [null, {}, ['20', '50'], 'NaN', 'Infinity', '-1', '5e2', '1'.repeat(70)])
    assert.equal(calculatorSelection({ budget: invalid }).budget, '10')
  assert.equal(calculatorSelection({ mode: 'invalid' }).mode, 'usage')
  assert.equal(calculatorSelection({ model: 'claude-opus-4-8', mode: 'published' }).mode, 'usage')
  assert.equal(calculatorSelection({ mode: 'budget', budget: '0' }).budget, '0')
})

test('decimal K/M quantities preserve whole tokens exactly and reject fractional or unsafe token counts', () => {
  assert.equal(readTokenCount('1.001', 'K'), 1001)
  assert.equal(readTokenCount('.000001', 'M'), 1)
  for (const unit of ['tokens', 'K', 'M'])
    for (const n of [0, 1, 1001, 1234567, Number.MAX_SAFE_INTEGER])
      assert.equal(readTokenCount(displayCount(n, unit), unit), n)
  for (const value of ['-1', '1e4', 'NaN', 'Infinity', '0.0000001', ''])
    assert.equal(readTokenCount(value, 'M'), null)
  assert.equal(readTokenCount('9007199254740992', 'tokens'), null)
})

test('official-only estimates remain usable without reporting savings or channel capacity', () => {
  const rates = catalog.find((r) => r.model.slug === 'gpt-5-5').rates
  const result = estimateUsage(rates, { input: 100000, output: 25000, cachedInput: 10000 })
  assert.deepEqual(result.official, { input: 0.5, output: 0.75, cache: 0.005, total: 1.255 })
  assert.equal(result.effective, null)
  assert.equal(result.savings, null)
  assert.equal(result.percent, null)
  const budget = estimateBudget(rates, 20, 80)
  assert.equal(budget.official.total, 2000000)
  assert.equal(budget.official.input, 1600000)
  assert.equal(budget.effective, null)
  assert.equal(budget.advantage, null)
})

test('nonuniform rates, zero prices, nonlinear tiers and missing cache charges keep comparisons well defined', () => {
  const rates = resolvePricing(
    quote({ multipliers: { output: 0.25 }, effectiveOverride: { cachedInput: 0 } }),
  )
  const u = estimateUsage(rates, { input: 1000000, output: 1000000, cachedInput: 1000000 })
  assert.equal(u.official.total, 10.5)
  assert.deepEqual(u.effective, { input: 1, output: 2, cache: 0, total: 3 })
  assert.equal(u.savings, 7.5)
  assert.equal(estimateBudget(rates, 10, 50).advantage, 5 / 1.5)
  const free = estimateBudget(resolvePricing(quote({ multiplier: 0 })), 20, 80)
  assert.equal(free.effective.kind, 'zero-rate')
  assert.equal(free.advantage, null)
  const nonlinear = quote({ calculation: 'nonlinear' })
  const tier = resolvePricing(nonlinear)
  assert.equal(usageToCost(tier, { input: 5, output: 0 }), null)
  assert.equal(budgetToTokens(tier, 5, 0), null)
  assert.equal(publishedMixCost(nonlinear, 100), null)
  assert.deepEqual(estimateUsage(tier, { input: 1, output: 0 }), {
    official: null,
    effective: null,
    percent: null,
    savings: null,
  })
  const partial = resolvePricing(quote({ multiplierKinds: ['input', 'output'] }))
  assert.equal(estimateUsage(partial, { input: 0, output: 0, cachedInput: 20 }).effective, null)
  assert.equal(estimateUsage(resolvePricing(), { input: 0, output: 0 }).official, null)
})

test('fixed-mix budget uses the published blend at full precision without implying itemized channel prices', () => {
  const row = catalog.find((r) => r.quote?.publishedMix)
  const result = publishedMixBudget(row.quote, 10)
  assert.ok(Math.abs(result.effective.total - (10 / 1.014) * 1000000) < 2)
  assert.ok(Math.abs(result.official.total - (10 / 6.76) * 1000000) < 2)
  assert.equal(result.effective.input + result.effective.output, result.effective.total)
  assert.ok(Math.abs(result.advantage - 1 / 0.15) < 1e-12)
  assert.equal(estimateBudget(row.rates, 10, 80).effective, null)
  assert.equal(publishedMixBudget({ ...row.quote, publishedMix: undefined }, 10), null)
})
