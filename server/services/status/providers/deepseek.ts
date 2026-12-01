import { DomUtils, parseDocument } from 'htmlparser2'
import type { Provider } from '../../../../app/types/catalog.ts'
import type { AvailabilityHistory, ComponentStatus, ServiceStatus, StatusIncident } from '../../../../app/types/status.ts'
import { compareSourceFreshness, componentState } from '../../../../shared/status.ts'
import { cachedSource, list, number, record, seconds, text, type Snapshot } from '../source.ts'
import { asFeed, componentList, incidentState, officialUrl, report, state, type Dependencies, type ProviderStatusAdapter } from './common.ts'

const pageId = 6410630422455
const coding: Record<string, string> = {
  '01KY4MVS8BM3F9JSYWACGQVG7A': 'DeepSeek V4 Pro API',
  '01KY4MVS8BSBSVW6053QJ37RJE': 'DeepSeek V4.1 Flash API',
}
// The official page renders its current verdict as an icon beside the exact component name.
// Confirm both the icon and its badge. History bars and the page-wide banner are out of scope.
const badges: [string, string, ServiceStatus][] = [
  ['lucide-check', 'bg-green-500', 'operational'], ['lucide-arrow-down-right', 'bg-yellow-500', 'degraded'],
  ['lucide-minus', 'bg-orange-500', 'partial-outage'], ['lucide-x', 'bg-red-500', 'major-outage'],
  ['lucide-wrench', 'bg-blue-500', 'maintenance'],
]
export function deepseekPage(body: string) {
  const doc = parseDocument(body)
  const names = DomUtils.findAll(el => el.name === 'span' && (el.attribs.class ?? '').split(/\s+/).includes('truncate'), doc.children)
  const components = Object.entries(coding).map(([id, name]) => {
    const label = name.replace(/ API$/, ' API服务(API Service)')
    const matches = names.filter(el => DomUtils.textContent(el).trim() === label)
    const group = matches.length === 1 ? matches[0]?.parent : null
    const badge = group && DomUtils.prevElementSibling(group)
    const icon = badge?.attribs['aria-hidden'] === 'true' && DomUtils.findOne(el => el.name === 'svg', badge.children)
    const found = badges.find(([shape, color]) => icon && icon.attribs.class?.split(/\s+/).includes(shape) && badge?.attribs.class?.split(/\s+/).includes(color))
    return { id, name, status: found?.[2] ?? 'unknown' as const }
  })
  if (components.every(c => c.status === 'unknown')) throw new Error('Unrecognized component badges')
  return { data: { components } }
}
type ComponentSnapshot = Snapshot<{ components: ComponentStatus[] }>
function mergeCurrentComponents(page: ComponentSnapshot, active: ComponentSnapshot): ComponentSnapshot {
  const snapshots = [page, active].sort((a, b) => compareSourceFreshness(a.source, b.source))
  const source = snapshots[0]!.source
  const components = (page.data?.components ?? active.data?.components ?? []).map(({ id, name }) => {
    const readings = snapshots.flatMap(snapshot => {
      const component = snapshot.data?.components.find(c => c.id === id)
      return component && component.status !== 'unknown' ? [{ ...component, statusSource: snapshot.source }] : []
    })
    const fresh = readings.filter(reading => reading.statusSource.freshness === 'fresh')
    const current = fresh.length ? fresh : readings
    const status = componentState(current)
    return current.find(c => c.status === status) ?? { id, name, status, statusSource: source }
  })
  return { source, data: { components } }
}
const validComponent = (id: unknown): id is string => typeof id === 'string' && Object.hasOwn(coding, id)
function windowAt(now: number) {
  const to = Math.floor(now / 1000)
  return { from: Math.floor(to / 86400) * 86400 - 29 * 86400, to }
}
function updates(row: Record<string, unknown>) {
  return Array.isArray(row.updates) ? list(row.updates).sort((a, b) => (number(a.at_seconds) ?? 0) - (number(b.at_seconds) ?? 0)) : []
}
function affected(row: Record<string, unknown>) {
  const states = new Map<string, ServiceStatus>()
  for (const update of [...updates(row), row]) {
    const changes = update.affected_components ?? update.component_changes
    if (!Array.isArray(changes)) continue
    for (const c of list(changes)) if (validComponent(c.component_id)) states.set(c.component_id, state(c.status))
  }
  return states
}
function incident(row: Record<string, unknown>, p: Provider, affectedIds: Set<string>): StatusIncident | null {
  const id = number(row.change_id, Number.MAX_SAFE_INTEGER)
  const title = text(row.title)
  if (!id || !Number.isInteger(id) || !title || (row.page_id != null && row.page_id !== pageId)) return null
  const maintenance = row.type === 'maintenance'
  if (!maintenance && row.type !== 'incident') return null
  return {
    id: String(id), source: 'provider-official', providerId: p.id, title, components: [...affectedIds].map(key => coding[key]!),
    status: incidentState(row.status), impact: maintenance ? 'maintenance' : 'unknown',
    startedAt: seconds(row.start_at_seconds), resolvedAt: seconds(row.close_at_seconds),
    updatedAt: seconds(updates(row).at(-1)?.at_seconds) ?? seconds(row.close_at_seconds) ?? seconds(row.start_at_seconds),
    url: officialUrl(p, String(id)),
  }
}
export function deepseekAdapter(p: Provider, { get, clock }: Dependencies): ProviderStatusAdapter {
  const base = new URL(`api/status-page/${pageId}/`, p.officialStatusUrl).href
  const pageUrl = p.officialStatusUrl!
  const pageStatus = cachedSource('provider-official', pageUrl, async () => deepseekPage(await get(pageUrl)), clock)
  const read = async (url: string) => record(record(JSON.parse(await get(url))).data)
  const current = cachedSource('provider-official', base + 'summary/active', async () => {
    const raw = await read(base + 'summary/active')
    const page = record(raw.page)
    if (page.page_id !== pageId) throw new Error('Unknown official page')
    const components = componentList(page.components, coding, 'component_id')
    const active = list(raw.active_changes)
    const events = []
    let complete = true
    for (const change of active) {
      if (incidentState(change.status) === 'resolved') continue
      const affectedStates = affected(change)
      for (const c of components) {
        const reported = affectedStates.get(c.id)
        if (reported && reported !== 'unknown') c.status = c.status === 'unknown' ? reported : componentState([c, { status: reported }])
      }
      const item = incident(change, p, new Set(affectedStates.keys()))
      if (item?.components.length) events.push(item)
      else if (!Array.isArray(change.affected_components) || !change.affected_components.length || affectedStates.size) complete = false
    }
    return { data: { components, active: { items: events, complete } } }
  }, clock)
  const structure = cachedSource('provider-official', base + 'summary/structure', async () => {
    const { from, to } = windowAt(clock())
    const requestedUrl = `${base}summary/structure?start_at_from_seconds=${from}&start_at_to_seconds=${to}`
    const raw = await read(requestedUrl)
    const rates = list(raw.component_uptimes)
    const impacts = list(raw.component_impacts)
    const byChange = new Map<number, Set<string>>()
    const components: AvailabilityHistory['components'] = Object.entries(coding).map(([id, name]) => {
      const rate = rates.find(r => r.component_id === id)
      const intervals: AvailabilityHistory['components'][number]['intervals'] = []
      for (const item of impacts.filter(i => i.component_id === id)) {
        const key = number(item.change_id, Number.MAX_SAFE_INTEGER)
        if (key) byChange.set(key, (byChange.get(key) ?? new Set()).add(id))
        const start = number(item.start_at_seconds)
        // The official history schema represents ongoing impacts with a zero end.
        const end = item.end_at_seconds === 0 ? to : number(item.end_at_seconds)
        if (start === null || end === null || Math.max(from, start) >= Math.min(to, end)) continue
        intervals.push({ from: seconds(Math.max(from, start))!, to: seconds(Math.min(to, end))!, status: state(item.status) })
      }
      return { id, name, availabilityPercent: number(rate?.uptime, 100), intervals }
    })
    return { data: { history: { from: seconds(from)!, to: seconds(to)!, components }, byChange }, requestedUrl }
  }, clock)
  const changes = cachedSource('provider-official', base + 'change/list', async () => {
    const { from, to } = windowAt(clock())
    const requestedUrl = `${base}change/list?start_at_seconds=${from}&end_at_seconds=${to}`
    const raw = await read(requestedUrl)
    const data = list(raw.items).flatMap(row => {
      const item = incident(row, p, new Set(affected(row).keys()))
      return item?.status === 'resolved' ? [item] : []
    })
    return { data, requestedUrl }
  }, clock)
  return { async fetchStatus() {
    const [page, now, history, recent] = await Promise.all([pageStatus(), current(), structure(), changes()])
    const items = (recent.data ?? []).flatMap(event => {
      const impacted = history.data?.byChange.get(Number(event.id)) ?? []
      const names = new Set([...event.components, ...Array.from(impacted, id => coding[id]!)])
      return names.size ? [{ ...event, components: [...names] }] : []
    })
    const currentStatus = mergeCurrentComponents(page, now)
    const result = report(p, currentStatus, asFeed({ source: now.source, data: now.data?.active ?? null }),
      asFeed({ source: recent.source, data: { items, complete: !!recent.data && history.source.freshness === 'fresh' } }))
    result.availability = { source: history.source, data: history.data?.history ?? null }
    return result
  } }
}
