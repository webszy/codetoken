import test from 'node:test'
import assert from 'node:assert/strict'
import { providers } from '../app/data/providers.ts'
import { historyDays, isStatusSummary, selectedHistoryDay, statusTime } from '../app/lib/status.ts'
import { ageSummary, componentState, statusPolicy, uniqueIncidents } from '../shared/status.ts'
import { createStatusService } from '../server/services/status/aggregate.ts'
import { gatewayFeedUrl, parseGateway } from '../server/services/status/gateway.ts'
import { deepseekAdapter, deepseekPage } from '../server/services/status/providers/deepseek.ts'
import { openaiAtom } from '../server/services/status/providers/openai.ts'
import { state } from '../server/services/status/providers/common.ts'
import { cachedSource, fetchText } from '../server/services/status/source.ts'

// Synthetic upstream fixtures live exclusively in the test suite.
const baseTime = Date.parse('2026-01-30T12:00:00Z')
const when = new Date(baseTime).toISOString()
const chat = '01JMXBRMFE6N2NNT7DG6XZQ6PW'
const responses = '01JP8CD9JR3HR6Y7G4Q75N4DVW'
const claude = 'k8w3r06qmzrp'
const pro = '01KY4MVS8BM3F9JSYWACGQVG7A'
const flash = '01KY4MVS8BSBSVW6053QJ37RJE'
const deepPage = 6410630422455
const metrics = { request_count_total: 25, total_tokens: '1.23M', today_tokens: '0.00M', success_rate: .8, error_rate: .2, qps_avg: 0, tps_avg: 4, ttft_avg_ms: 180, cpu_usage_percent: .5, health_score: 0, load_avg: [0, .1, .2] }
const gateway = (overview = metrics, generatedAt = when) => `window.CODETOKEN_FEED = ${JSON.stringify({ sub2api: { available: true, generatedAt, overview }, aiRadar: { private: 'PRIVATE_SENTINEL' } })};`
const badge = (name, icon, color) => `<div><div aria-hidden="true" class="bg-${color}-500"><svg class="lucide ${icon}"></svg></div><div><span class="truncate">${name} API服务(API Service)</span></div></div>`
const deepHtml = badge('DeepSeek V4 Pro', 'lucide-check', 'green') + badge('DeepSeek V4.1 Flash', 'lucide-check', 'green')
const xmlEntry = (id, title, component, status = 'Resolved') => `<entry><id>https://status.openai.com//incidents/${id}</id><title>${title}</title><updated>${when}</updated><summary type="html">&lt;b&gt;Status: ${status}&lt;/b&gt;&lt;b&gt;Affected components&lt;/b&gt;&lt;ul&gt;&lt;li&gt;${component} (Operational)&lt;/li&gt;&lt;/ul&gt;</summary></entry>`
const atom = entries => `<feed xmlns="http://www.w3.org/2005/Atom">${entries}</feed>`
const report = (id, name, status) => ({ id, name, status })
const incident = (id, component, status = 'resolved') => ({ id, name: 'Fixture incident', status, created_at: when, updated_at: when, components: [{ id: component }], shortlink: 'https://untrusted.example/redirect', incident_updates: [{ body: 'PRIVATE_SENTINEL' }] })
const testUpstreams = new Map([
  [gatewayFeedUrl, gateway()],
  ['https://status.openai.com/api/v2/summary.json', { page: { updated_at: '2020-01-01T00:00:00Z' }, components: [report(chat, 'Chat Completions', 'operational'), report(responses, 'Responses', 'major_outage'), report('other', 'Login', 'major_outage')] }],
  ['https://status.openai.com/feed.atom', atom(xmlEntry('A1', 'API fixture', 'Chat Completions', 'Identified') + xmlEntry('A2', 'Old fixture', 'Responses') + xmlEntry('web', 'Login fixture', 'Login'))],
  ['https://status.openai.com/api/v2/incidents.json', { incidents: [incident('A2', responses)] }],
  ['https://status.claude.com/api/v2/summary.json', { page: { updated_at: when }, components: [report(claude, 'Claude API', 'operational'), report('code', 'Claude Code', 'major_outage')], incidents: [incident('other', 'code', 'identified')], scheduled_maintenances: [incident('planned', claude, 'scheduled')] }],
  ['https://status.claude.com/api/v2/incidents.json', { incidents: [incident('C1', claude), incident('C1', claude), incident('other', 'code')] }],
  ['https://status.deepseek.com/', deepHtml],
  [`https://status.deepseek.com/api/status-page/${deepPage}/summary/active`, { data: { page: { page_id: deepPage, components: [{ component_id: pro },{ component_id: flash }] }, active_changes: [] } }],
  [`https://status.deepseek.com/api/status-page/${deepPage}/summary/structure`, { data: {
    component_uptimes: [{ component_id: pro, uptime: 98.37 }],
    component_impacts: [{ component_id: pro, change_id: 123, start_at_seconds: baseTime / 1000 - 900, end_at_seconds: baseTime / 1000 - 600, status: 'partial_outage' }],
  } }],
  [`https://status.deepseek.com/api/status-page/${deepPage}/change/list`, { data: { items: [{ change_id: 123, page_id: deepPage, title: 'Scoped change', type: 'incident', status: 'resolved', start_at_seconds: baseTime / 1000 - 900, close_at_seconds: baseTime / 1000 - 600, updates: [] }] } }],
])
function setup(upstreams = testUpstreams, gatewayEnabled) {
  let now = baseTime
  const calls = new Map()
  const broken = new Set()
  const get = async url => {
    const key = url.split('?')[0]
    calls.set(key, (calls.get(key) ?? 0) + 1)
    if (broken.has(key)) throw new Error('Simulated source timeout')
    assert.ok(upstreams.has(key), key)
    const raw = upstreams.get(key)
    return typeof raw === 'string' ? raw : JSON.stringify(raw)
  }
  return { run: createStatusService({ get, clock: () => now }, gatewayEnabled), calls, broken, advance: ms => { now += ms } }
}

test('default status reads skip gateway telemetry and preserve official reports across refreshes', async () => {
  const s = setup()
  for (let i = 0; i < 2; i++) {
    const summary = await s.run()
    assert.ok(isStatusSummary(summary))
    assert.equal(s.calls.has(gatewayFeedUrl), false)
    assert.equal(summary.gateway.source.url, null)
    assert.equal(summary.gateway.source.fetchedAt, null)
    assert.deepEqual(summary.gateway.metrics, [])
    assert.ok(summary.providers.every(p => p.official.source.freshness === 'fresh'))
    assert.ok(summary.providers[0].active.items.length)
    assert.ok(summary.providers[2].availability.data)
    s.advance(statusPolicy.official.ttlMs)
  }
})

test('legacy JSON-only adapter keeps counts, precision, units, window samples and a real zero distinct from missing', () => {
  const byId = overview => Object.fromEntries(parseGateway(gateway(overview)).data.metrics.map(m => [m.id, m]))
  const m = byId(metrics)
  assert.equal(m.tokens.value, 1230000)
  assert.equal(m.tokens.rounded, true)
  assert.equal(m.requests.value, 25)
  assert.equal(m.successRate.value, 80)
  assert.equal(m.cpu.value, .5)
  assert.equal(m.upstreamScore.value, 0)
  assert.equal(m.ttft.value, 180)
  const empty = byId({ request_count_total: 0, success_rate: 1, ttft_avg_ms: 0 })
  assert.equal(empty.requests.value, 0)
  assert.equal(empty.successRate.value, null)
  assert.equal(empty.tokens.value, null)
  assert.equal(empty.ttft.value, null)
  assert.equal(byId({ request_count_total: 2, success_rate: 1, qps_avg: 0 }).successRate.value, null)
  assert.throws(() => parseGateway(gateway({})))
  assert.throws(() => parseGateway(gateway(metrics, 'not a date')))
  assert.throws(() => parseGateway(gateway() + 'globalThis.untrusted = true'))
})

test('A and B · gateway verdict, provider-native outage and CodeToken route failure stay independent', async () => {
  const snapshot = await setup(testUpstreams, true).run()
  assert.ok(isStatusSummary(snapshot))
  const deep = snapshot.providers.find(p => p.providerId === 'deepseek')
  snapshot.gateway.status = 'operational'
  deep.access = { ...deep.access, status: 'degraded', requestCount: 12, source: snapshot.gateway.source }
  const view = ageSummary(snapshot, baseTime, false)
  assert.equal(view.gateway.status, 'operational')
  assert.equal(view.providers[0].official.status, 'major-outage')
  assert.equal(view.providers[1].official.status, 'operational')
  assert.equal(view.providers[2].official.status, 'operational')
  assert.equal(view.providers[2].access.status, 'degraded')
})
test('C and E · timeouts preserve successful source times, allow partial results and expire stale readings', async () => {
  const s = setup()
  const first = await s.run()
  const url = first.providers[0].official.source.url
  s.broken.add(url)
  s.advance(statusPolicy.official.ttlMs)
  const stale = await s.run()
  assert.equal(stale.providers[0].official.source.freshness, 'stale')
  assert.equal(stale.providers[0].official.source.lastSuccessfulFetchAt, when)
  assert.notEqual(stale.providers[0].official.source.fetchedAt, when)
  assert.equal(stale.providers[1].official.source.freshness, 'fresh')
  assert.equal(stale.providers[0].official.status, 'major-outage')
  assert.equal(stale.partial, true)
  s.advance(statusPolicy.official.maxAgeMs)
  assert.equal((await s.run()).providers[0].official.status, 'unknown')
  const cold = setup()
  cold.broken.add(url)
  assert.equal((await cold.run()).providers[0].official.source.lastSuccessfulFetchAt, null)
  s.broken.clear()
  s.advance(statusPolicy.official.ttlMs)
  assert.equal((await s.run()).providers[0].official.source.freshness, 'fresh')
})
test('D and G · no telemetry or no route samples cannot produce availability or success', async () => {
  const s = setup(testUpstreams, true)
  s.broken.add(gatewayFeedUrl)
  const r = await s.run()
  assert.deepEqual(r.gateway.metrics, [])
  assert.equal(r.gateway.status, 'unknown')
  for (const p of r.providers) {
    assert.equal(p.access.status, 'unknown')
    assert.equal(p.access.requestCount, null)
    assert.equal(p.access.successRatePercent, null)
  }
  const p = r.providers[1]
  p.access = { ...p.access, status: 'operational', successRatePercent: 100, requestCount: 0, source: { ...p.official.source, type: 'gateway-telemetry', observedAt: when } }
  const access = ageSummary(r, baseTime, false).providers[1].access
  assert.equal(access.status, 'unknown')
  assert.equal(access.successRatePercent, null)
})
test('F · only reported impact intervals fill history days and only the official percentage is displayed', async () => {
  const r = await setup().run()
  const history = r.providers[2].availability.data
  const [a, b] = history.components
  const days = historyDays(history, a)
  assert.equal(days.length, 30)
  assert.equal(days.filter(day => day.status === null).length, 29)
  assert.equal(days.at(-1).status, 'partial-outage')
  assert.equal(a.availabilityPercent, 98.37)
  assert.equal(b.availabilityPercent, null)
  assert.ok(historyDays(history, b).every(d => d.status === null))
})
test('a history selection follows its UTC date when a midnight refresh shortens the window', async () => {
  const service = setup()
  const days = async () => {
    const range = (await service.run()).providers[2].availability.data
    return historyDays(range, range.components[0])
  }
  service.advance(12 * 3_600_000 - statusPolicy.official.ttlMs)
  const before = await days()
  service.advance(statusPolicy.official.ttlMs)
  const midnight = await days()
  assert.equal(before.length, 30)
  assert.equal(midnight.length, 29)
  assert.equal(selectedHistoryDay(midnight, before[29].date), midnight[28])
  assert.equal(selectedHistoryDay(midnight, before[8].date), midnight[7])
  assert.equal(selectedHistoryDay(midnight, before[0].date), midnight[0])
  assert.equal(selectedHistoryDay(midnight), midnight[0])
  assert.equal(selectedHistoryDay([], before[29].date), undefined)
})
test('adapters map only registered components, use safe incident URLs and deduplicate updates', async () => {
  const r = await setup().run()
  const [o, a, d] = r.providers
  assert.deepEqual(o.official.components.map(c => c.id), [chat, responses])
  assert.deepEqual(a.official.components.map(c => c.id), [claude])
  assert.equal(o.active.items[0].url, 'https://status.openai.com/incidents/A1')
  assert.equal(o.history.items[0].startedAt, when)
  assert.equal(a.active.items[0].status, 'scheduled')
  assert.equal(a.history.items.length, 1)
  assert.equal(d.history.items[0].url, 'https://status.deepseek.com/incidents/123')
  assert.ok([o,a,d].every(p => [...p.active.items, ...p.history.items].every(i => i.source === 'provider-official' && i.providerId === p.providerId)))
  assert.doesNotMatch(JSON.stringify(r), /PRIVATE_SENTINEL|untrusted\.example|incident_updates|shortlink|load_avg|request_id/)
  assert.deepEqual(Object.keys(o.official.source).sort(), ['type','url','observedAt','fetchedAt','lastSuccessfulFetchAt','freshness'].sort())
  const i = a.history.items[0]
  assert.deepEqual(uniqueIncidents([{ ...i, updatedAt: null }, i, { ...i, source: 'gateway' }]).length, 2)
  assert.equal(uniqueIncidents([i, { ...i, updatedAt: null, status: 'monitoring' }])[0].status, 'resolved')
})
test('unrecognized states, missing components and changed DeepSeek markup fail closed', async () => {
  assert.equal(state('OK'), 'unknown')
  assert.equal(componentState([{ status: 'operational' },{ status: 'unknown' }]), 'unknown')
  assert.throws(() => deepseekPage('<div>All Systems Operational</div>'))
  assert.throws(() => deepseekPage(badge('DeepSeek V4 Pro', 'lucide-check', 'red')))
  const parsed = deepseekPage(badge('DeepSeek V4 Pro','lucide-minus','orange'))
  assert.deepEqual(parsed.data.components.map(c => c.status), ['partial-outage','unknown'])
  const s = setup()
  s.broken.add('https://status.deepseek.com/')
  const d = (await s.run()).providers[2]
  assert.equal(d.official.status, 'unknown')
  assert.equal(d.history.items.length, 1)
  const p = providers[0]
  assert.throws(() => openaiAtom('<!DOCTYPE foo><feed/>', p))
  assert.throws(() => openaiAtom('<html/>', p))
  assert.throws(() => openaiAtom('<feed', p))
  assert.equal(openaiAtom(atom(xmlEntry('id','title','Chat Completions').replace('https://status.openai.com','https://bad.example')), p).items.length, 0)
})
test('DeepSeek active JSON can explicitly override a page badge and scopes maintenance to the affected API', async () => {
  const p = providers.find(p => p.id === 'deepseek')
  const change = { change_id: 456, type: 'maintenance', title: 'Fixture maintenance', status: 'in_progress', start_at_seconds: baseTime / 1000, affected_components: [{ component_id: pro, status: 'maintenance' }] }
  const report = await deepseekAdapter(p, { clock: () => baseTime, get: async url => {
    if (url.endsWith('/summary/active')) return JSON.stringify({ data: { page: { page_id: deepPage, components: [{ component_id: pro }, { component_id: flash }] }, active_changes: [change] } })
    const data = testUpstreams.get(url.split('?')[0])
    return typeof data === 'string' ? data : JSON.stringify(data)
  } }).fetchStatus()
  assert.equal(report.official.status, 'maintenance')
  assert.equal(report.official.components.find(c => c.id === flash).status, 'operational')
  assert.deepEqual(report.active.items[0].components, ['DeepSeek V4 Pro API'])
  assert.equal(report.active.items[0].url, 'https://status.deepseek.com/incidents/456')
  assert.equal(report.active.items[0].status, 'in-progress')
  assert.equal(report.access.status, 'unknown')
})
test('DeepSeek merges independent component readings and expires only the source that reported an outage', async () => {
  const pageUrl = 'https://status.deepseek.com/'
  const activeUrl = `${pageUrl}api/status-page/${deepPage}/summary/active`
  const upstreams = new Map(testUpstreams)
  upstreams.set(pageUrl, badge('DeepSeek V4 Pro', 'lucide-check', 'green') + badge('DeepSeek V4.1 Flash', 'lucide-x', 'red'))
  const change = { change_id: 987, type: 'incident', title: 'Pro is degraded', status: 'investigating', affected_components: [{ component_id: pro, status: 'degraded' }] }
  upstreams.set(activeUrl, { data: { ...upstreams.get(activeUrl).data, active_changes: [change] } })
  const service = setup(upstreams)
  const first = (await service.run()).providers[2].official
  assert.deepEqual(first.components.map(c => [c.id, c.status, c.statusSource.url]), [
    [pro, 'degraded', activeUrl], [flash, 'major-outage', pageUrl],
  ])
  assert.equal(first.status, 'major-outage')
  assert.equal(first.source.url, pageUrl)

  service.broken.add(pageUrl)
  service.advance(statusPolicy.official.ttlMs)
  const mixed = await service.run()
  assert.ok(isStatusSummary(mixed))
  const official = mixed.providers[2].official
  assert.deepEqual(official.components.map(c => c.statusSource.freshness), ['fresh', 'stale'])
  assert.equal(official.source.lastSuccessfulFetchAt, when)
  const expired = ageSummary(mixed, baseTime + statusPolicy.official.maxAgeMs, false).providers[2].official
  assert.deepEqual(expired.components.map(c => c.status), ['degraded', 'unknown'])
  assert.equal(expired.status, 'degraded')
  assert.equal(expired.source.url, activeUrl)

  service.broken.delete(pageUrl)
  service.broken.add(activeUrl)
  upstreams.set(pageUrl, deepHtml)
  service.advance(statusPolicy.official.ttlMs)
  const recovered = (await service.run()).providers[2].official
  assert.equal(recovered.status, 'operational')
  assert.ok(recovered.components.every(c => c.statusSource.url === pageUrl && c.statusSource.freshness === 'fresh'))
})
test('OpenAI retains each active incident’s source and last success across independent refreshes', async () => {
  const summaryUrl = 'https://status.openai.com/api/v2/summary.json'
  const atomUrl = 'https://status.openai.com/feed.atom'
  const upstreams = new Map(testUpstreams)
  const summary = upstreams.get(summaryUrl)
  upstreams.set(summaryUrl, { ...summary, incidents: [incident('cached', chat, 'identified'), incident('closing', responses, 'investigating')] })
  upstreams.set(atomUrl, atom(''))
  const service = setup(upstreams)
  assert.equal((await service.run()).providers[0].active.complete, true)

  service.broken.add(summaryUrl)
  service.advance(statusPolicy.official.ttlMs)
  const cached = (await service.run()).providers[0].active
  assert.equal(cached.complete, false)
  assert.equal(cached.source.url, summaryUrl)
  assert.equal(cached.items.length, 2)
  for (const item of cached.items) {
    assert.equal(item.statusSource.freshness, 'stale')
    assert.equal(item.statusSource.lastSuccessfulFetchAt, when)
  }

  upstreams.set(atomUrl, atom(xmlEntry('live', 'New incident', 'Responses', 'Investigating') + xmlEntry('closing', 'Resolved incident', 'Responses')))
  service.advance(statusPolicy.official.ttlMs)
  const mixed = await service.run()
  assert.ok(isStatusSummary(mixed))
  const items = mixed.providers[0].active.items
  assert.deepEqual(items.map(i => i.id).sort(), ['cached', 'live'])
  const live = items.find(i => i.id === 'live').statusSource
  assert.equal(live.url, atomUrl)
  assert.equal(live.freshness, 'fresh')
  assert.equal(live.lastSuccessfulFetchAt, mixed.generatedAt)
  assert.equal(items.find(i => i.id === 'cached').statusSource.lastSuccessfulFetchAt, when)
  const aged = ageSummary(mixed, baseTime + statusPolicy.official.maxAgeMs, false)
  assert.deepEqual(aged.providers[0].active.items.map(i => i.id), ['live'])

  upstreams.set(summaryUrl, { ...summary, incidents: [] })
  service.broken.clear()
  service.advance(statusPolicy.official.ttlMs)
  const recovered = (await service.run()).providers[0].active
  assert.equal(recovered.complete, true)
  assert.deepEqual(recovered.items, [])
})
test('overlapping homepage, SSR and manual reads coalesce and each source uses its own TTL', async () => {
  const s = setup(testUpstreams, true)
  await Promise.all(Array.from({ length: 8 }, () => s.run()))
  assert.equal(s.calls.size, testUpstreams.size)
  assert.ok([...s.calls.values()].every(n => n === 1))
  s.advance(statusPolicy.gateway.ttlMs)
  await s.run()
  assert.equal(s.calls.get(gatewayFeedUrl), 2)
  assert.equal(s.calls.get('https://status.openai.com/feed.atom'), 1)
  s.advance(statusPolicy.official.ttlMs)
  await s.run()
  assert.equal(s.calls.get('https://status.openai.com/feed.atom'), 2)
})
test('old telemetry re-fetched successfully still expires by observation time; official silence ages by fetch time', async () => {
  const s = setup(testUpstreams, true)
  const first = await s.run()
  assert.equal(first.providers[0].official.source.freshness, 'fresh')
  s.advance(statusPolicy.gateway.staleMs)
  assert.equal((await s.run()).gateway.source.freshness, 'stale')
  s.advance(statusPolicy.gateway.maxAgeMs)
  assert.equal((await s.run()).gateway.source.freshness, 'unavailable')
  const disconnected = ageSummary(first, baseTime + 1, true)
  assert.equal(disconnected.providers[1].official.source.freshness, 'stale')
  assert.equal(ageSummary(first, baseTime + statusPolicy.official.maxAgeMs, true).providers[1].official.status, 'unknown')
})
test('Workers-compatible Fetch rejects redirects and oversized bodies and times out independently', async () => {
  const redirect = async (_url, options) => {
    assert.equal(options.redirect, 'manual')
    assert.equal(options.headers, undefined)
    return new Response(null, { status: 302, headers: { location: 'https://untrusted.example/' } })
  }
  await assert.rejects(fetchText(gatewayFeedUrl, redirect))
  await assert.rejects(fetchText(gatewayFeedUrl, async () => new Response('oversize'), 100, 3))
  const hang = async (_url, { signal }) => new Promise((_, reject) => {
    const timer = setTimeout(() => reject(Error('failed to abort')), 200)
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason) }, { once: true })
  })
  await assert.rejects(fetchText(gatewayFeedUrl, hang, 10), { name: 'TimeoutError' })
})
test('invalid normalized input, unsafe links and partial upstream responses degrade independently', async () => {
  const s = setup()
  s.broken.add('https://status.claude.com/api/v2/incidents.json')
  const r = await s.run()
  assert.equal(r.providers[1].history.source.freshness, 'unavailable')
  assert.equal(r.providers[1].official.status, 'operational')
  assert.ok(isStatusSummary(r))
  const bad = structuredClone(r)
  bad.providers[0].active.items[0].url = 'javascript:alert(1)'
  assert.equal(isStatusSummary(bad), false)
  const invalidSource = { ...r.providers[0].official.source, url: 'https://untrusted.example/' }
  const badReading = structuredClone(r)
  badReading.providers[0].active.items[0].statusSource = invalidSource
  assert.equal(isStatusSummary(badReading), false)
  delete badReading.providers[0].active.items[0].statusSource
  badReading.providers[2].official.components[0].statusSource = invalidSource
  assert.equal(isStatusSummary(badReading), false)
  assert.equal(isStatusSummary({ ...r, providers: [r.providers[1]] }), false)
  assert.equal(isStatusSummary({ ...r, generatedAt: 'tomorrow' }), false)
  assert.notEqual(statusTime(when, 'en'), statusTime(when, 'zh-CN'))
  const failed = cachedSource('provider-official', gatewayFeedUrl, async () => { throw new Error('PRIVATE_SENTINEL') }, () => baseTime)
  assert.deepEqual((await failed()).data, null)
})
