import { catalog, getProviders } from './catalog.ts'
import { tokenKinds } from '../types/pricing.ts'
import { readAmount } from './pricing.ts'

export const unitPlaces = { tokens: 0, K: 3, M: 6 } as const
export type TokenUnit = keyof typeof unitPlaces
export type CalculatorMode = 'usage' | 'budget' | 'published'

export function readTokenCount(raw: string, unit: TokenUnit) {
  const value = raw.trim()
  if (value.length > 40 || readAmount(value) === null) return null
  const [whole, decimal = ''] = value.split('.')
  const places = unitPlaces[unit]
  if (/[1-9]/.test(decimal.slice(places))) return null
  const count = Number((whole || '0') + decimal.slice(0, places).padEnd(places, '0'))
  return Number.isSafeInteger(count) ? count : null
}
export function displayCount(count: number, unit: TokenUnit) {
  const places = unitPlaces[unit]
  if (!places) return String(count)
  const digits = String(count).padStart(places + 1, '0')
  const decimal = digits.slice(-places).replace(/0+$/, '')
  return digits.slice(0, -places) + (decimal ? `.${decimal}` : '')
}

export function calculatorSelection(query: Record<string, unknown> = {}, initialModelId?: string) {
  const scalar = (key: string) =>
    typeof query[key] === 'string' && query[key].length <= 60 ? query[key] : ''
  const model =
    catalog.find((row) => row.model.slug === scalar('model')) ??
    catalog.find((row) => row.model.id === initialModelId)
  const provider =
    model?.provider ?? getProviders().find((p) => p.slug === scalar('provider')) ?? catalog[0]?.provider
  const first = model ?? catalog.find((row) => row.provider.id === provider?.id)
  const selected = catalog.find(row => row.model.id === first?.model.id && row.quote?.scopeKey === scalar('tier')) ?? first
  const requested = scalar('mode')
  const mode: CalculatorMode =
    requested === 'budget' || requested === 'usage'
      ? requested
      : selected?.quote?.publishedMix &&
          (requested === 'published' || (!requested && initialModelId !== undefined))
        ? 'published'
        : 'usage'
  const budget = scalar('budget')
  const unit: TokenUnit = scalar('unit') === 'K' ? 'K' : scalar('unit') === 'M' ? 'M' : 'tokens'
  const count = (field: string, fallback: number) => readTokenCount(scalar(field), unit) === null ? displayCount(fallback, unit) : scalar(field)
  const share = readAmount(scalar('share'))
  return {
    unit, share: share !== null && share <= 100 ? scalar('share') : '80',
    volume: count('volume', 1_000_000),
    amounts: Object.fromEntries(tokenKinds.map(k => [k, count(k, k === 'input' ? 100_000 : k === 'output' ? 25_000 : 0)])) as Record<typeof tokenKinds[number], string>,
    budgetBasis: scalar('basis') === 'published' && selected?.quote?.publishedMix ? 'published' as const : 'uncached' as const,
    providerId: provider?.id,
    rowId: selected?.id ?? '',
    mode,
    budget: readAmount(budget) === null ? '10' : budget,
  }
}

// The same allowlist is used for share URLs and language links. Credentials and tracking never enter a shared calculation.
export const calculatorFields = ['provider', 'model', 'tier', 'mode', 'budget', 'unit', 'share', 'volume', 'basis', ...tokenKinds] as const
