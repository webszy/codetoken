import type { Provider } from '../../../../app/types/catalog.ts'
import { cachedSource, iso, list, record } from '../source.ts'
import { asFeed, componentList, report, statuspageIncident, type Dependencies, type Events, type ProviderStatusAdapter } from './common.ts'

const components = { k8w3r06qmzrp: 'Claude API (api.anthropic.com)' } as const

function events(raw: unknown, p: Provider, maintenance = false): Events {
  const items = []
  let complete = true
  for (const row of list(raw)) {
    const affected = [
      ...(Array.isArray(row.components) ? list(row.components).map(c => c.id) : []),
      ...(Array.isArray(row.incident_updates) ? list(row.incident_updates).flatMap(u => Array.isArray(u.affected_components) ? list(u.affected_components).map(c => c.code) : []) : []),
    ]
    if (!affected.length) complete = false
    if (!affected.includes('k8w3r06qmzrp')) continue
    const item = statuspageIncident(row, p, Object.values(components), maintenance)
    if (item) items.push(item)
    else complete = false
  }
  return { items, complete }
}
export function anthropicAdapter(p: Provider, { get, clock }: Dependencies): ProviderStatusAdapter {
  const summaryUrl = new URL('api/v2/summary.json', p.officialStatusUrl).href
  const historyUrl = new URL('api/v2/incidents.json', p.officialStatusUrl).href
  const current = cachedSource('provider-official', summaryUrl, async () => {
    const root = record(JSON.parse(await get(summaryUrl)))
    const incidents = events(root.incidents ?? [], p)
    const maintenance = events(root.scheduled_maintenances ?? [], p, true)
    const active = {
      items: [...incidents.items, ...maintenance.items].filter(i => i.status !== 'resolved'),
      complete: Array.isArray(root.incidents) && Array.isArray(root.scheduled_maintenances) && incidents.complete && maintenance.complete,
    }
    return { data: { components: componentList(root.components, components), active }, observedAt: iso(record(root.page).updated_at) }
  }, clock)
  const past = cachedSource('provider-official', historyUrl, async () => {
    const all = events(record(JSON.parse(await get(historyUrl))).incidents, p)
    return { data: { ...all, items: all.items.filter(i => i.status === 'resolved') } }
  }, clock)
  return { async fetchStatus() {
    const [now, history] = await Promise.all([current(), past()])
    return report(p, now, asFeed({ source: now.source, data: now.data?.active ?? null }), asFeed(history))
  } }
}
