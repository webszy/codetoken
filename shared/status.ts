import type { Provider } from '../app/types/catalog.ts'
import type { ComponentStatus, Freshness, IncidentFeed, ProviderAccess, ProviderReport, ServiceStatus, StatusIncident, StatusSource, StatusSummary } from '../app/types/status.ts'

export const statusPolicy = {
  refreshMs: 60_000,
  gateway: { enabled: false, ttlMs: 45_000, staleMs: 900_000, maxAgeMs: 3_600_000 },
  official: { ttlMs: 300_000, staleMs: 900_000, maxAgeMs: 3_600_000 },
  timeoutMs: 4500,
  edgeSeconds: 30,
}

export function missingSource(type: StatusSource['type'], url: string | null = null): StatusSource {
  return { type, url, freshness: 'unavailable', fetchedAt: null, observedAt: null, lastSuccessfulFetchAt: null }
}
export function emptyFeed(source: StatusSource): IncidentFeed {
  return { source, complete: false, items: [] }
}
export function missingAccess(): ProviderAccess {
  return {
    status: 'unknown', successRatePercent: null, averageTTFTMs: null, averageLatencyMs: null,
    requestCount: null, windowSeconds: null, source: missingSource('gateway-telemetry'),
  }
}
export function blankProvider(p: Provider): ProviderReport {
  const source = missingSource('provider-official', p.officialStatusUrl)
  return {
    providerId: p.id, access: missingAccess(), official: { status: 'unknown', components: [], source },
    active: emptyFeed(source), history: emptyFeed(source), availability: null,
  }
}

// A provider's last status change can predate a successful read by months.
// The gateway publishes sampled telemetry, whose observation time does limit its lifetime.
export function freshnessAt(source: StatusSource, now: number, failed = false): Freshness {
  if (!source.lastSuccessfulFetchAt || source.freshness === 'unavailable') return 'unavailable'
  const gateway = source.type === 'gateway-telemetry'
  const policy = gateway ? statusPolicy.gateway : statusPolicy.official
  const received = Date.parse(source.lastSuccessfulFetchAt)
  const reference = gateway && source.observedAt ? Math.min(received, Date.parse(source.observedAt)) : received
  const age = now - reference
  if (!Number.isFinite(age) || age >= policy.maxAgeMs) return 'unavailable'
  return failed || source.freshness === 'stale' || age >= policy.staleMs ? 'stale' : 'fresh'
}

const severity: ServiceStatus[] = ['major-outage', 'partial-outage', 'degraded', 'maintenance', 'unknown', 'operational']
export function componentState(components: Pick<ComponentStatus, 'status'>[]): ServiceStatus {
  return severity.find(state => components.some(c => c.status === state)) ?? 'unknown'
}
const freshnessOrder: Record<Freshness, number> = { fresh: 0, stale: 1, unavailable: 2 }
export function compareSourceFreshness(a: StatusSource, b: StatusSource) {
  return freshnessOrder[a.freshness] - freshnessOrder[b.freshness]
    || (b.lastSuccessfulFetchAt ?? '').localeCompare(a.lastSuccessfulFetchAt ?? '')
}
export function summarizeComponents(components: ComponentStatus[], source: StatusSource): ProviderReport['official'] {
  const status = componentState(components)
  const readings = components.filter(c => c.status === status).map(c => c.statusSource ?? source).sort(compareSourceFreshness)
  // All components must be operational. A single observation can establish an outage.
  return { status, components, source: (status === 'operational' ? readings.at(-1) : readings[0]) ?? source }
}
export function uniqueIncidents(items: StatusIncident[]) {
  const rows = new Map<string, StatusIncident>()
  for (const item of items) {
    const key = `${item.source}/${item.providerId ?? ''}/${item.id}`
    const previous = rows.get(key)
    if (!previous || (item.updatedAt ?? '') > (previous.updatedAt ?? '')) rows.set(key, item)
  }
  return [...rows.values()].sort((a, b) => (b.updatedAt ?? b.startedAt ?? '').localeCompare(a.updatedAt ?? a.startedAt ?? ''))
}

// Reassess even if the browser loses access to the aggregation endpoint.
export function ageSummary(summary: StatusSummary, now: number, failed: boolean): StatusSummary {
  const age = (s: StatusSource): StatusSource => ({ ...s, freshness: freshnessAt(s, now, failed) })
  function feed(f: IncidentFeed): IncidentFeed {
    const source = age(f.source)
    const items = f.items.flatMap(item => {
      const statusSource = item.statusSource ? age(item.statusSource) : source
      return statusSource.freshness === 'unavailable' ? [] : [{ ...item, statusSource }]
    })
    return { source, complete: f.complete && source.freshness === 'fresh', items }
  }
  const source = age(summary.gateway.source)
  const providers = summary.providers.map((row) => {
    const access = age(row.access.source)
    const accessReading = access.freshness === 'unavailable' ? missingAccess() : row.access
    const official = age(row.official.source)
    const components = row.official.components.map(component => {
      const statusSource = component.statusSource ? age(component.statusSource) : official
      return { ...component, statusSource, status: statusSource.freshness === 'unavailable' ? 'unknown' as const : component.status }
    })
    const historySource = row.availability && age(row.availability.source)
    return {
      ...row,
      access: {
        ...accessReading, ...(accessReading.requestCount === 0 && { status: 'unknown' as const, successRatePercent: null, averageTTFTMs: null, averageLatencyMs: null }), source: access,
      },
      official: summarizeComponents(components, official),
      active: feed(row.active), history: feed(row.history),
      availability: historySource && { source: historySource, data: historySource.freshness === 'unavailable' ? null : row.availability!.data },
    }
  })
  return {
    ...summary, partial: summary.partial || failed || source.freshness !== 'fresh' || providers.some(p => p.official.source.freshness !== 'fresh'),
    gateway: { source, status: source.freshness === 'unavailable' ? 'unknown' : summary.gateway.status, metrics: source.freshness === 'unavailable' ? [] : summary.gateway.metrics },
    codeTokenIncidents: { active: feed(summary.codeTokenIncidents.active), history: feed(summary.codeTokenIncidents.history) },
    providers,
  }
}
