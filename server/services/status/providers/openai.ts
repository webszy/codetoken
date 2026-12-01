import { SaxesParser } from 'saxes'
import type { Provider } from '../../../../app/types/catalog.ts'
import type { StatusIncident } from '../../../../app/types/status.ts'
import { compareSourceFreshness, uniqueIncidents } from '../../../../shared/status.ts'
import { cachedSource, iso, list, record, text, type Snapshot } from '../source.ts'
import { asFeed, componentList, idOf, impact, incidentState, officialUrl, report, statuspageIncident, type Dependencies, type Events, type ProviderStatusAdapter } from './common.ts'

const components = { '01JMXBRMFE6N2NNT7DG6XZQ6PW': 'Chat Completions', '01JP8CD9JR3HR6Y7G4Q75N4DVW': 'Responses' }

// OpenAI's incidents.json supplies timestamps but omits affected component IDs.
// Its Atom feed explicitly names affected components in a separate list.
export function openaiAtom(body: string, p: Provider) {
  const parser = new SaxesParser()
  const path: string[] = []
  const entries: Record<string, string>[] = []
  let entry: Record<string, string> | null = null
  let isFeed = false
  parser.on('doctype', () => { throw new Error('Unsupported Atom document') })
  parser.on('opentag', tag => {
    path.push(tag.name)
    if (path.length === 1) isFeed = tag.name === 'feed' && tag.attributes.xmlns === 'http://www.w3.org/2005/Atom'
    if (path.length === 2 && tag.name === 'entry') entry = {}
  })
  function characters(value: string) {
    const key = path[2]
    if (entry && path.length === 3 && key && ['title', 'id', 'summary', 'updated', 'published'].includes(key)) entry[key] = (entry[key] ?? '') + value
  }
  parser.on('text', characters)
  parser.on('cdata', characters)
  parser.on('closetag', () => {
    if (path.length === 2 && path[1] === 'entry' && entry) { entries.push(entry); entry = null }
    path.pop()
  })
  parser.write(body).close()
  if (!isFeed) throw new Error('Invalid Atom feed')
  const items: StatusIncident[] = []
  let historyComplete = true
  for (const row of entries) {
    const summary = row.summary ?? ''
    const status = incidentState(summary.match(/<b>Status:\s*([^<]+)<\/b>/i)?.[1]?.trim().toLowerCase())
    const affected = summary.match(/<b>Affected components<\/b>\s*<ul>([\s\S]*?)<\/ul>/i)?.[1]
    const labels = [...(affected ?? '').matchAll(/<li>\s*([^<]+?)\s*\([^<()]+\)\s*<\/li>/gi)].map(m => m[1]?.trim())
    const names = Object.values(components).filter(name => labels.includes(name))
    const origin = new URL(p.officialStatusUrl!).origin
    const id = row.id?.startsWith(`${origin}/`) && idOf(row.id.slice(origin.length).match(/^\/+incidents\/([a-z0-9-]+)$/i)?.[1])
    const title = text(row.title)
    if (!labels.length || !id || !title || status === 'unknown') {
      historyComplete = false
    }
    if (!names.length || !id || !title) continue
    const updatedAt = iso(row.updated)
    items.push({
      id, title, status, source: 'provider-official', providerId: p.id, components: names,
      impact: 'unknown', startedAt: iso(row.published), updatedAt, resolvedAt: null, url: officialUrl(p, id),
    })
  }
  return { items: uniqueIncidents(items), historyComplete }
}
function activeIncidents(summary: Snapshot<Events>, atom: Snapshot<StatusIncident[]>) {
  if (summary.data?.complete && summary.source.freshness === 'fresh') return asFeed(summary)

  // Deduplicate before excluding resolved events. For equal event timestamps the freshest read wins.
  const snapshots = [
    { source: summary.source, items: summary.data?.items ?? [] },
    { source: atom.source, items: atom.data ?? [] },
  ].sort((a, b) => compareSourceFreshness(a.source, b.source))
  const items = uniqueIncidents(snapshots.flatMap(({ source, items }) =>
    items.map(item => ({ ...item, statusSource: source })),
  )).filter(item => item.status !== 'resolved')
  const source = snapshots.find(snapshot => items.some(item => item.statusSource === snapshot.source))?.source ?? atom.source
  return asFeed({ source, data: { items, complete: false } })
}
export function openaiAdapter(p: Provider, { get, clock }: Dependencies): ProviderStatusAdapter {
  const url = (path: string) => new URL(path, p.officialStatusUrl).href
  const current = cachedSource('provider-official', url('api/v2/summary.json'), async () => {
    const root = record(JSON.parse(await get(url('api/v2/summary.json'))))
    const active: Events = { items: [], complete: Array.isArray(root.incidents) }
    for (const row of list(root.incidents ?? [])) {
      const ids = Array.isArray(row.components) ? list(row.components).map(c => c.id) : []
      if (!ids.length) active.complete = false
      const names = Object.entries(components).filter(([id]) => ids.includes(id)).map(([, name]) => name)
      if (!names.length) continue
      const item = statuspageIncident(row, p, names)
      if (item && item.status !== 'resolved') active.items.push(item)
      if (!item) active.complete = false
    }
    return { data: { components: componentList(root.components, components), active }, observedAt: iso(record(root.page).updated_at) }
  }, clock)
  const atom = cachedSource('provider-official', url('feed.atom'), async () => ({ data: openaiAtom(await get(url('feed.atom')), p) }), clock)
  const timestamps = cachedSource('provider-official', url('api/v2/incidents.json'), async () => {
    const rows = list(record(JSON.parse(await get(url('api/v2/incidents.json')))).incidents)
    return { data: new Map(rows.map(r => [idOf(r.id), { startedAt: iso(r.started_at) ?? iso(r.created_at), resolvedAt: iso(r.resolved_at), impact: impact(r.impact) }])) }
  }, clock)
  return { async fetchStatus() {
    const [now, feed, details] = await Promise.all([current(), atom(), timestamps()])
    const incidents = (feed.data?.items ?? []).map(item => ({ ...item, ...details.data?.get(item.id) }))
    const active = activeIncidents({ source: now.source, data: now.data?.active ?? null }, { source: feed.source, data: incidents })
    const history = asFeed({ source: feed.source, data: { items: incidents.filter(i => i.status === 'resolved'), complete: feed.data?.historyComplete ?? false } })
    return report(p, now, active, history)
  } }
}
