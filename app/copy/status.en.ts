import type { Freshness, IncidentState, MetricId, ServiceStatus, StatusIncident } from '../types/status.ts'

export const statusSeo = {
  title: 'CodeToken Status — API Gateway & AI Provider Status | CodeToken',
  description: 'Check CodeToken API gateway availability, service performance, and official OpenAI, Anthropic, and DeepSeek API status.',
}
export const stateLabel: Record<ServiceStatus, string> = {
  operational: 'Operational', degraded: 'Degraded Performance', 'partial-outage': 'Partial Outage',
  'major-outage': 'Major Outage', maintenance: 'Under Maintenance', unknown: 'Unknown',
}
export const gatewayTitle: Record<ServiceStatus, string> = {
  operational: 'CodeToken Gateway Operational', degraded: 'Degraded Performance', 'partial-outage': 'Partial Service Outage',
  'major-outage': 'Major Service Outage', maintenance: 'Scheduled Maintenance', unknown: 'Gateway Status Unknown',
}
export const freshnessLabel: Record<Freshness, string> = { fresh: 'Fresh', stale: 'Stale', unavailable: 'Unavailable' }
export const incidentLabel: Record<IncidentState, string> = {
  investigating: 'Investigating', identified: 'Identified', monitoring: 'Monitoring', resolved: 'Resolved',
  scheduled: 'Scheduled', 'in-progress': 'In progress', unknown: 'Incident status unknown',
}
export const incidentSourceLabel: Record<StatusIncident['source'], string> = {
  gateway: 'CodeToken Gateway', 'provider-access': 'CodeToken Access', 'provider-official': 'Official API',
}
export const statusCopy = {
  title: 'CodeToken System Status', crumb: 'Status',
  description: 'Monitor CodeToken API gateway availability, request performance, and official AI provider service status.',
  gateway: 'CodeToken Gateway', gatewayKnown: 'Gateway status reported by CodeToken monitoring.',
  gatewayUnknown: 'The public gateway feed publishes request metrics. An overall availability verdict is unavailable.',
  accessWarning: 'Some provider routes are experiencing degraded performance.',
  performance: 'Gateway Performance', trends: 'Gateway Trends', providers: 'AI Provider Status', availability: 'Availability History',
  active: 'Active Incidents', history: 'Incident History', information: 'Status Information',
  gatewaySource: 'CodeToken gateway telemetry', sampleTime: 'Snapshot observed', updated: 'Last updated',
  lastFetched: 'Last successful fetch', lastChecked: 'Last checked', timeUnknown: 'Unavailable',
  noData: 'No Data', sampleMissing: 'No valid sample', 
  noMetrics: 'No current gateway metrics are available.', metricDetails: 'Load and upstream metrics',
  noTrends: 'The gateway publishes snapshots. Request, token and latency time series are unavailable.',
  noAvailability: 'Historical Data Unavailable', gatewayHistory: 'CodeToken has no public time-based gateway availability record.',
  refresh: 'Refresh', refreshing: 'Refreshing…', auto: 'Auto-refresh every 60 s', paused: 'Auto-refresh paused',
  refreshFailed: 'Status refresh failed. Last successful readings are shown where available.',
  access: 'CodeToken Access', official: 'Official API Status', providerLevel: 'Provider-level status',
  modelScope: 'These readings cover the provider. Model-level telemetry is unavailable.',
  noAccess: 'No public per-provider request samples.', window: 'Sample window', seconds: 's',
  samples: 'Requests sampled', success: 'Request success', ttft: 'Average TTFT', latency: 'Average latency',
  services: 'API components', officialLink: 'View official status', systemLink: 'View System Status',
  officialUnknown: 'The source publishes no explicit current API verdict for these components.',
  providerIncidents: 'Active official incidents', officialHistory: 'Official component availability',
  historyScope: 'DeepSeek reports availability for each API component over the displayed UTC window. Each day shows its most severe recorded interval. Gray marks days without interval records.',
  filter: 'Filter incident history', all: 'All', codeToken: 'CodeToken', more: 'Show more incidents',
  emptyActive: 'No active incidents reported.', partialActive: 'No active incidents reported by available sources.',
  incidentsUnavailable: 'Incident data unavailable.', emptyHistory: 'No matching resolved incidents in the available history.',
  limitedIncidents: 'Incident coverage is incomplete.', codeTokenMissing: 'CodeToken gateway and provider-access incident feeds are unavailable.',
  started: 'Started', incidentUpdated: 'Updated', providerAccessSuffix: 'Access',
  gatewayNote: 'Request counts are cumulative. Token totals retain the precision published by CodeToken. The source does not specify the duration of its live averages or classify request errors.',
  accessNote: 'Provider access requires CodeToken request samples attributed to that provider. The gateway feed publishes only site-wide aggregates.',
  officialNote: 'Official readings cover the listed API components. Providers publish incident titles and service changes on their own schedules.',
  cacheNote: 'Gateway readings are cached for 45 seconds and official readings for five minutes. A failed fetch marks the last reading stale. Current readings expire after one hour.',
  coverageNote: 'OpenAI publishes a rolling feed. The history includes events linked to the selected API components. All times are in UTC.',
  homepage: { title: 'Live Service Status' },
}
const live = 'Live average · window unpublished'
const snapshot = 'At observation'
const cumulative = 'Since monitoring began'
export const metricCopy: Record<MetricId, { label: string; unit: string; window: string }> = {
  requests: { label: 'Requests', unit: 'requests', window: cumulative },
  tokens: { label: 'Total tokens', unit: 'tokens', window: cumulative },
  todayTokens: { label: 'Today’s tokens', unit: 'tokens', window: 'Source reporting day · timezone unpublished' },
  successRate: { label: 'Request success rate', unit: '%', window: 'Source window unpublished' },
  errorRate: { label: 'Request error rate', unit: '%', window: 'Source window unpublished' },
  qps: { label: 'Average QPS', unit: 'req/s', window: live },
  tps: { label: 'Average TPS', unit: 'tok/s', window: live },
  ttft: { label: 'Time to first token', unit: 'ms', window: live },
  cpu: { label: 'CPU usage', unit: '%', window: snapshot }, memory: { label: 'Memory usage', unit: '%', window: snapshot },
  loadFirst: { label: 'Load average · first reading', unit: 'load', window: 'Source window unpublished' },
  loadSecond: { label: 'Load average · second reading', unit: 'load', window: 'Source window unpublished' },
  loadThird: { label: 'Load average · third reading', unit: 'load', window: 'Source window unpublished' },
  upstreamScore: { label: 'Upstream health score', unit: '/ 100', window: 'Source window unpublished' },
}
