import { providers } from '../data/providers.ts'
import { site } from '../data/site.ts'
import { incidentStates, metricNames, serviceStates, type AvailabilityHistory, type ServiceStatus, type StatusSummary } from '../types/status.ts'
import { componentState } from '../../shared/status.ts'

const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const arrayOf = (v: unknown, check: (v: unknown) => boolean) => Array.isArray(v) && v.every(check)
const str = (v: unknown) => typeof v === 'string'
const oneOf = (v: unknown, values: readonly string[]) => typeof v === 'string' && values.includes(v)
const nullableNumber = (v: unknown, max = Infinity) => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max)
const timestamp = (v: unknown) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v) && Number.isFinite(Date.parse(v))
const dateOrNull = (v: unknown) => v === null || timestamp(v)
const hosts = new Set([site.url, ...providers.map(p => new URL(p.officialStatusUrl!).origin)])
function publicUrl(v: unknown) {
  if (v === null) return true
  if (typeof v !== 'string') return false
  try { const u = new URL(v); return !u.username && !u.password && hosts.has(u.origin) } catch { return false }
}
const source = (v: unknown) => object(v) && oneOf(v.type, ['provider-official', 'gateway-telemetry']) &&
  publicUrl(v.url) && oneOf(v.freshness, ['fresh', 'stale', 'unavailable']) &&
  dateOrNull(v.fetchedAt) && dateOrNull(v.observedAt) && dateOrNull(v.lastSuccessfulFetchAt)
const component = (v: unknown) => object(v) && str(v.id) && str(v.name) && oneOf(v.status, serviceStates) &&
  (v.statusSource === undefined || source(v.statusSource))
const incident = (v: unknown) => object(v) && str(v.id) && str(v.title) && arrayOf(v.components, str) &&
  oneOf(v.source, ['gateway', 'provider-access', 'provider-official']) && (v.providerId === null || providers.some(p => p.id === v.providerId)) &&
  (v.statusSource === undefined || source(v.statusSource)) &&
  oneOf(v.status, incidentStates) && oneOf(v.impact, ['unknown', 'minor', 'major', 'critical', 'maintenance']) &&
  dateOrNull(v.startedAt) && dateOrNull(v.updatedAt) && dateOrNull(v.resolvedAt) && publicUrl(v.url)
const feed = (v: unknown) => object(v) && source(v.source) && typeof v.complete === 'boolean' && arrayOf(v.items, incident)
const interval = (v: unknown) => object(v) && timestamp(v.from) && timestamp(v.to) && oneOf(v.status, serviceStates)
function history(v: unknown) {
  return object(v) && timestamp(v.from) && timestamp(v.to) && arrayOf(v.components, c => object(c) && str(c.name) &&
    str(c.id) && nullableNumber(c.availabilityPercent, 100) && arrayOf(c.intervals, interval))
}
function report(v: unknown) {
  if (!object(v) || !providers.some(p => p.id === v.providerId) || !object(v.access) || !object(v.official)) return false
  const a = v.access
  return source(a.source) && oneOf(a.status, serviceStates) && nullableNumber(a.successRatePercent, 100) &&
    [a.averageTTFTMs, a.averageLatencyMs, a.windowSeconds, a.requestCount].every(n => nullableNumber(n)) &&
    source(v.official.source) && oneOf(v.official.status, serviceStates) && arrayOf(v.official.components, component) &&
    feed(v.active) && feed(v.history) && (v.availability === null || (object(v.availability) && source(v.availability.source) && (v.availability.data === null || history(v.availability.data))))
}
export function isStatusSummary(v: unknown): v is StatusSummary {
  return object(v) && v.schemaVersion === 1 && timestamp(v.generatedAt) && typeof v.partial === 'boolean' &&
    object(v.gateway) && source(v.gateway.source) && oneOf(v.gateway.status, serviceStates) &&
    arrayOf(v.gateway.metrics, m => object(m) && oneOf(m.id, metricNames) && nullableNumber(m.value) && typeof m.rounded === 'boolean') &&
    object(v.codeTokenIncidents) && feed(v.codeTokenIncidents.active) && feed(v.codeTokenIncidents.history) &&
    Array.isArray(v.providers) && v.providers.length === providers.length && v.providers.every(report) &&
    new Set(v.providers.map(p => p.providerId)).size === providers.length
}

export function statusTime(value: string | null | undefined, locale: string = site.locale) {
  return value ? new Intl.DateTimeFormat(locale, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short',
  }).format(new Date(value)) : null
}

export function historyDays(range: AvailabilityHistory, component: AvailabilityHistory['components'][number]) {
  const result: { date: string; status: ServiceStatus | null }[] = []
  const end = Date.parse(range.to)
  for (let start = Date.parse(range.from); start < end && result.length < 30; start += 86400_000) {
    const next = Math.min(end, start + 86400_000)
    const records = component.intervals.filter(i => Date.parse(i.from) < next && Date.parse(i.to) > start)
    result.push({ date: new Date(start).toISOString(), status: records.length ? componentState(records) : null })
  }
  return result
}

export function selectedHistoryDay(days: ReturnType<typeof historyDays>, date?: string) {
  // UTC ISO dates sort chronologically. Clamp a selection outside a refreshed window.
  return days.find(day => day.date >= (date ?? '')) ?? days.at(-1)
}
