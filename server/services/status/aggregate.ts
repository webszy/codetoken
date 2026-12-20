import { providers } from '../../../app/data/providers.ts'
import type { Provider, ProviderId } from '../../../app/types/catalog.ts'
import type { StatusSummary } from '../../../app/types/status.ts'
import { blankProvider, emptyFeed, missingSource, statusPolicy } from '../../../shared/status.ts'
import { gatewayReader } from './gateway.ts'
import { anthropicAdapter } from './providers/anthropic.ts'
import { deepseekAdapter } from './providers/deepseek.ts'
import { openaiAdapter } from './providers/openai.ts'
import type { Dependencies, ProviderStatusAdapter } from './providers/common.ts'
import { fetchText } from './source.ts'

const adapters: Record<ProviderId, (p: Provider, deps: Dependencies) => ProviderStatusAdapter> = {
  openai: openaiAdapter, anthropic: anthropicAdapter, deepseek: deepseekAdapter,
}
export function createStatusService(deps: Dependencies = { get: fetchText, clock: Date.now }, gatewayEnabled = statusPolicy.gateway.enabled) {
  const readGateway = gatewayEnabled ? gatewayReader(deps.get, deps.clock) : null
  const readers = providers.map(p => ({ p, adapter: adapters[p.id](p, deps) }))
  return async (): Promise<StatusSummary> => {
    const [gateway, reports] = await Promise.all([
      readGateway?.() ?? { data: null, source: missingSource('gateway-telemetry') },
      Promise.all(readers.map(({ p, adapter }) => adapter.fetchStatus().catch(() => blankProvider(p)))),
    ])
    const missing = emptyFeed(missingSource('gateway-telemetry'))
    return {
      schemaVersion: 1, generatedAt: new Date(deps.clock()).toISOString(),
      partial: !gateway.data || gateway.data.status === 'unknown' || reports.some(r =>
        r.access.status === 'unknown' || r.official.status === 'unknown' || r.official.source.freshness !== 'fresh' || !r.active.complete),
      gateway: { status: gateway.data?.status ?? 'unknown', metrics: gateway.data?.metrics ?? [], source: gateway.source },
      providers: reports, codeTokenIncidents: { active: missing, history: missing },
    }
  }
}
export const getStatusSummary = createStatusService()
