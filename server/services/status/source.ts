import type { StatusSource } from '../../../app/types/status.ts'
import { freshnessAt, missingSource, statusPolicy } from '../../../shared/status.ts'

export const record = (v: unknown): Record<string, unknown> => {
  if (typeof v !== 'object' || !v || Array.isArray(v)) throw new Error('Invalid source record')
  return v as Record<string, unknown>
}
export function list(v: unknown) {
  if (!Array.isArray(v)) throw new Error('Invalid source collection')
  return v.map(record)
}
export function number(v: unknown, max = Infinity): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null
}
export function iso(v: unknown): string | null {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d\d:\d\d)$/i.test(v)) return null
  const ms = Date.parse(v)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}
export function seconds(v: unknown) {
  const n = number(v, 253402300799)
  return n && Number.isInteger(n) ? new Date(n * 1000).toISOString() : null
}
export function text(v: unknown, max = 300) {
  return typeof v === 'string' ? v.replace(/\s+/gu, ' ').trim().slice(0, max) : ''
}

export type GetText = (url: string) => Promise<string>
export async function fetchText(url: string, request = fetch, timeoutMs = statusPolicy.timeoutMs, limit = 1024 * 1024) {
  const signal = AbortSignal.timeout(timeoutMs)
  // workerd supports manual redirects. The non-2xx check below rejects them before reading.
  const response = await request(url, { signal, redirect: 'manual' })
  if (!response.ok || Number(response.headers.get('content-length')) > limit) {
    await response.body?.cancel()
    throw new Error('Source unavailable')
  }
  const reader = response.body?.getReader()
  if (!reader) throw new Error('Missing source response')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let body = ''
  try {
    for (;;) {
      const chunk = await reader.read()
      if (chunk.done) return body + decoder.decode()
      size += chunk.value.byteLength
      if (size > limit) throw new Error('Source exceeds limit')
      body += decoder.decode(chunk.value, { stream: true })
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
export interface Reading<T> { data: T; observedAt?: string | null; requestedUrl?: string }
export interface Snapshot<T> { data: T | null; source: StatusSource }

export function cachedSource<T>(type: StatusSource['type'], url: string, load: () => Promise<Reading<T>>, clock: () => number) {
  const ttl = type === 'gateway-telemetry' ? statusPolicy.gateway.ttlMs : statusPolicy.official.ttlMs
  let source = missingSource(type, url)
  let data: T | null = null
  let nextTry = 0
  let pending: Promise<void> | null = null
  async function update() {
    const fetchedAt = new Date(clock()).toISOString()
    try {
      const next = await load()
      const received = clock()
      if (type === 'gateway-telemetry' && next.observedAt && Date.parse(next.observedAt) > received + 60_000) throw new Error('Invalid observation time')
      if (type === 'gateway-telemetry' && source.observedAt && next.observedAt && next.observedAt < source.observedAt) throw new Error('Older observation')
      data = next.data
      source = { type, url: next.requestedUrl ?? url, freshness: 'fresh', fetchedAt, observedAt: next.observedAt ?? null, lastSuccessfulFetchAt: new Date(received).toISOString() }
    } catch {
      source = { ...source, fetchedAt, freshness: source.lastSuccessfulFetchAt ? 'stale' : 'unavailable' }
    } finally {
      nextTry = clock() + ttl
    }
  }
  return async (): Promise<Snapshot<T>> => {
    if (clock() >= nextTry) {
      pending ??= update().finally(() => { pending = null })
      await pending
    }
    const current = { ...source, freshness: freshnessAt(source, clock()) }
    return { data: current.freshness === 'unavailable' ? null : data, source: current }
  }
}
