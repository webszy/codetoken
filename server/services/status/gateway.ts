import { site } from '../../../app/data/site.ts'
import type { GatewayMetric, MetricId, ServiceStatus } from '../../../app/types/status.ts'
import { cachedSource, iso, number, record, type GetText } from './source.ts'

export const gatewayFeedUrl = `${site.url}/feed-data.js`

// The legacy publisher wraps a JSON literal in a window assignment and a notification.
// Only the literal is parsed. Upstream JavaScript never runs on the server or in the browser.
export function parseGateway(body: string) {
  const literal = body.trim().match(/^window\.CODETOKEN_FEED\s*=\s*(\{[\s\S]*\})\s*;\s*(?:window\.dispatchEvent\(new CustomEvent\(\s*"codetoken-feed-ready"\s*,\s*\{\s*detail:\s*window\.CODETOKEN_FEED\s*\}\s*\)\);?)?\s*$/)
  if (!literal) throw new Error('Invalid gateway envelope')
  const feed = record(record(JSON.parse(literal[1]!)).sub2api)
  const observedAt = iso(feed.generatedAt) ?? iso(feed.fetchedAt)
  if (feed.available !== true || !observedAt) throw new Error('Missing gateway observation')
  const r = record(feed.overview)
  const metrics: GatewayMetric[] = []
  const put = (id: MetricId, value: number | null, rounded = false) => metrics.push({ id, value, rounded })
  const count = number(r.request_count_total)
  const requests = count !== null && Number.isSafeInteger(count) ? count : null
  put('requests', requests)
  for (const [id, value] of [['tokens', r.total_tokens], ['todayTokens', r.today_tokens]] as const) {
    const compact = typeof value === 'string' && /^(\d+(?:\.\d+)?)\s*([KMBT]?)$/i.exec(value)
    const suffix = compact ? compact[2]!.toUpperCase() : ''
    const n = compact ? Number(compact[1]) * 1000 ** ['','K','M','B','T'].indexOf(suffix) : value
    put(id, number(n, Number.MAX_SAFE_INTEGER), !!suffix)
  }
  // The feed does not publish the rate window denominator. A fractional result
  // evidences samples; an isolated 1 or 0 with no observed traffic does not.
  const success = number(r.success_rate, 1)
  const error = number(r.error_rate, 1)
  const qps = number(r.qps_avg)
  const sampled = requests !== null && requests > 0 && ((qps ?? 0) > 0 || [success, error].some(v => v !== null && v > 0 && v < 1))
  put('successRate', sampled && success !== null ? success * 100 : null)
  put('errorRate', sampled && error !== null ? error * 100 : null)
  put('qps', qps)
  put('tps', number(r.tps_avg))
  put('ttft', requests === 0 ? null : number(r.ttft_avg_ms) || null)
  put('cpu', number(r.cpu_usage_percent, 100))
  put('memory', number(r.memory_usage_percent, 100))
  if (Array.isArray(r.load_avg) && r.load_avg.length === 3) {
    const loads = r.load_avg
    const loadIds = ['loadFirst', 'loadSecond', 'loadThird'] as const
    loadIds.forEach((id, i) => put(id, number(loads[i])))
  }
  put('upstreamScore', number(r.health_score, 100))
  if (!metrics.some(m => m.value !== null)) throw new Error('No valid gateway fields')
  return { data: { status: 'unknown' as ServiceStatus, metrics }, observedAt }
}

export function gatewayReader(get: GetText, clock: () => number) {
  return cachedSource('gateway-telemetry', gatewayFeedUrl, async () => parseGateway(await get(gatewayFeedUrl)), clock)
}
