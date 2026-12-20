import { site } from '../../../app/data/site.ts'
import { isStatusSummary } from '../../../app/lib/status.ts'
import { ageSummary, statusPolicy } from '../../../shared/status.ts'
import { getStatusSummary } from '../../services/status/aggregate.ts'

// A constant cache key also keeps visitor query strings and headers out of all source requests.
export default defineEventHandler(async (event) => {
  const edge = (globalThis as { caches?: { default?: Cache } }).caches?.default
  const key = `${site.url}/api/status/summary?schema=1&gateway=${statusPolicy.gateway.enabled}`
  const cacheControl = `public, max-age=0, s-maxage=${statusPolicy.edgeSeconds}, must-revalidate`
  setResponseHeader(event, 'Cache-Control', cacheControl)
  setResponseHeader(event, 'X-Robots-Tag', 'noindex')
  if (edge) {
    const hit = await edge.match(key).catch(() => undefined)
    const data: unknown = hit && await hit.json().catch(() => null)
    if (isStatusSummary(data)) return ageSummary(data, Date.now(), false)
  }
  const summary = await getStatusSummary()
  if (edge) {
    const response = Response.json(summary, { headers: { 'Cache-Control': `public, max-age=${statusPolicy.edgeSeconds}` } })
    event.waitUntil(edge.put(key, response).catch(() => {}))
  }
  return summary
})
