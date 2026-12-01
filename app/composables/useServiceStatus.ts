import { basePath, pathLocale } from '../../shared/locales'
import { ageSummary, statusPolicy } from '../../shared/status'
import { isStatusSummary } from '~/lib/status'
import type { NuxtApp } from '#app'
import type { StatusSummary } from '~/types/status'

// Share an in-flight read across route transitions within one app (one SSR request or browser tab).
const inFlight = new WeakMap<NuxtApp, { promise: Promise<void>; controller: AbortController }>()
const consumers = new WeakMap<NuxtApp, number>()
export function useServiceStatus(server = false) {
  const app = useNuxtApp()
  const snapshot = useState<StatusSummary | null>('status-summary-v1', () => null)
  const failed = useState('status-refresh-failed', () => false)
  const clock = ref(snapshot.value ? Date.parse(snapshot.value.generatedAt) : 0)
  const loading = ref(false)
  const visible = ref(true)
  let timer: ReturnType<typeof setInterval> | undefined
  let switchingLanguage = false
  onBeforeRouteLeave((to, from) => { switchingLanguage = basePath(to.path) === basePath(from.path) && pathLocale(to.path) !== pathLocale(from.path) })
  const data = computed(() => snapshot.value && ageSummary(snapshot.value, clock.value, failed.value))
  async function refresh() {
    let request = inFlight.get(app)
    if (!request) {
      const controller = new AbortController()
      request = { controller, promise: read(controller.signal) }
      inFlight.set(app, request)
    }
    loading.value = true
    try { await request.promise } finally {
      if (inFlight.get(app) === request) inFlight.delete(app)
      clock.value = Date.now()
      loading.value = false
    }
  }
  async function read(signal: AbortSignal) {
    try {
      const next: unknown = await $fetch('/api/status/summary', { signal, retry: 0, timeout: 9000 })
      if (signal.aborted) return
      if (!isStatusSummary(next)) throw new Error('Invalid status summary')
      snapshot.value = next
      failed.value = false
    } catch {
      if (!signal.aborted) failed.value = true
    }
  }
  if (import.meta.server && server) onServerPrefetch(refresh)
  function visibility() {
    clearInterval(timer)
    visible.value = !document.hidden
    if (!visible.value) return
    clock.value = Date.now()
    if (!snapshot.value || failed.value || clock.value - Date.parse(snapshot.value.generatedAt) >= statusPolicy.refreshMs) void refresh()
    timer = setInterval(refresh, statusPolicy.refreshMs)
  }
  onMounted(() => {
    consumers.set(app, (consumers.get(app) ?? 0) + 1)
    visibility()
    document.addEventListener('visibilitychange', visibility)
  })
  onBeforeUnmount(() => {
    const remaining = Math.max(0, (consumers.get(app) ?? 1) - 1)
    consumers.set(app, remaining)
    if (!remaining && !switchingLanguage) { inFlight.get(app)?.controller.abort(); inFlight.delete(app) }
    if (import.meta.client) document.removeEventListener('visibilitychange', visibility)
    clearInterval(timer)
  })
  return { data, failed, loading, visible, refresh }
}
