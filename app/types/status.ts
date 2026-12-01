import type { ProviderId } from './catalog.ts'

export const serviceStates = ['operational', 'degraded', 'partial-outage', 'major-outage', 'maintenance', 'unknown'] as const
export type ServiceStatus = typeof serviceStates[number]
export type Freshness = 'fresh' | 'stale' | 'unavailable'
export interface StatusSource {
  type: 'gateway-telemetry' | 'provider-official'
  url: string | null
  fetchedAt: string | null
  lastSuccessfulFetchAt: string | null
  observedAt: string | null
  freshness: Freshness
}

export const metricNames = [
  'requests', 'tokens', 'todayTokens', 'successRate', 'errorRate', 'qps', 'tps', 'ttft',
  'cpu', 'memory', 'loadFirst', 'loadSecond', 'loadThird', 'upstreamScore',
] as const
export type MetricId = typeof metricNames[number]
export interface GatewayMetric {
  id: MetricId
  value: number | null
  rounded: boolean
}
export interface ComponentStatus {
  id: string
  name: string
  status: ServiceStatus
  /** A component inherits official.source unless its verdict came from a separate reading. */
  statusSource?: StatusSource
}
export interface ProviderAccess {
  status: ServiceStatus
  successRatePercent: number | null
  averageTTFTMs: number | null
  averageLatencyMs: number | null
  requestCount: number | null
  windowSeconds: number | null
  source: StatusSource
}

export const incidentStates = ['investigating', 'identified', 'monitoring', 'resolved', 'scheduled', 'in-progress', 'unknown'] as const
export type IncidentState = typeof incidentStates[number]
export interface StatusIncident {
  id: string
  source: 'gateway' | 'provider-access' | 'provider-official'
  /** A merged incident can have a different last successful fetch from its containing feed. */
  statusSource?: StatusSource
  providerId: ProviderId | null
  title: string
  components: string[]
  status: IncidentState
  impact: 'minor' | 'major' | 'critical' | 'maintenance' | 'unknown'
  startedAt: string | null
  updatedAt: string | null
  resolvedAt: string | null
  url: string | null
}
export interface IncidentFeed {
  source: StatusSource
  complete: boolean
  items: StatusIncident[]
}
export interface AvailabilityHistory {
  from: string
  to: string
  components: {
    id: string
    name: string
    availabilityPercent: number | null
    intervals: { from: string; to: string; status: ServiceStatus }[]
  }[]
}
export interface ProviderReport {
  providerId: ProviderId
  access: ProviderAccess
  official: { status: ServiceStatus; components: ComponentStatus[]; source: StatusSource }
  active: IncidentFeed
  history: IncidentFeed
  availability: { data: AvailabilityHistory | null; source: StatusSource } | null
}
export interface StatusSummary {
  schemaVersion: 1
  generatedAt: string
  partial: boolean
  gateway: { status: ServiceStatus; metrics: GatewayMetric[]; source: StatusSource }
  codeTokenIncidents: { active: IncidentFeed; history: IncidentFeed }
  providers: ProviderReport[]
}
