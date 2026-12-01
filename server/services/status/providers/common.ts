import type { Provider } from '../../../../app/types/catalog.ts'
import type { ComponentStatus, IncidentFeed, ProviderReport, ServiceStatus, StatusIncident } from '../../../../app/types/status.ts'
import { blankProvider, componentState, uniqueIncidents } from '../../../../shared/status.ts'
import { iso, list, text, type GetText, type Snapshot } from '../source.ts'

export interface Dependencies { get: GetText; clock: () => number }
export interface ProviderStatusAdapter { fetchStatus(): Promise<ProviderReport> }
export type ComponentMap = Readonly<Record<string, string>>
export type Events = { items: StatusIncident[]; complete: boolean }

export function state(raw: unknown): ServiceStatus {
  switch (raw) {
    case 'operational': return 'operational'
    case 'degraded_performance': case 'degraded': return 'degraded'
    case 'partial_outage': return 'partial-outage'
    case 'full_outage': case 'major_outage': return 'major-outage'
    case 'under_maintenance': case 'maintenance': return 'maintenance'
    default: return 'unknown'
  }
}
export function incidentState(raw: unknown): StatusIncident['status'] {
  switch (raw) {
    case 'investigating': case 'identified': case 'monitoring': case 'scheduled': case 'resolved': return raw
    case 'in_progress': case 'in-progress': case 'verifying': return 'in-progress'
    case 'completed': case 'closed': return 'resolved'
    default: return 'unknown'
  }
}
export function impact(raw: unknown): StatusIncident['impact'] {
  return raw === 'minor' || raw === 'major' || raw === 'critical' || raw === 'maintenance' ? raw : 'unknown'
}
export function componentList(raw: unknown, map: ComponentMap, key = 'id'): ComponentStatus[] {
  const rows = list(raw)
  return Object.entries(map).map(([id, name]) => {
    const row = rows.find(r => r[key] === id)
    return { id, name, status: state(row?.status) }
  })
}
export function idOf(raw: unknown) {
  return typeof raw === 'string' && /^[A-Za-z0-9-]{1,80}$/.test(raw) ? raw : null
}
export function officialUrl(p: Provider, id: string) {
  return new URL(`incidents/${id}`, p.officialStatusUrl).href
}
export function statuspageIncident(row: Record<string, unknown>, provider: Provider, names: string[], maintenance = false): StatusIncident | null {
  const id = idOf(row.id)
  const title = text(row.name)
  if (!id || !title) return null
  return {
    id, providerId: provider.id, source: 'provider-official', title, components: names,
    status: incidentState(row.status), impact: maintenance ? 'maintenance' : impact(row.impact),
    startedAt: iso(row.scheduled_for) ?? iso(row.started_at) ?? iso(row.created_at), updatedAt: iso(row.updated_at),
    resolvedAt: iso(row.resolved_at), url: officialUrl(provider, id),
  }
}
export function asFeed(snapshot: Snapshot<Events>): IncidentFeed {
  const items = uniqueIncidents(snapshot.data?.items ?? [])
  return {
    source: snapshot.source, items: items.slice(0, 50),
    complete: items.length <= 50 && snapshot.source.freshness === 'fresh' && snapshot.data?.complete === true,
  }
}
export function report(provider: Provider, snapshot: Snapshot<{ components: ComponentStatus[] }>, active: IncidentFeed, history: IncidentFeed): ProviderReport {
  const components = snapshot.data?.components ?? []
  return {
    ...blankProvider(provider), official: { components, status: componentState(components), source: snapshot.source },
    active, history,
  }
}
