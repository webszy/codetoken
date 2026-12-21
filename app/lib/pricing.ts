import { tokenKinds } from '../types/pricing.ts'
import type { ModelPricing, TokenKind, TokenPrices, Usage } from '../types/pricing.ts'

const million = 1_000_000
export const validRate = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0
const validCount = (value: number) => Number.isSafeInteger(value) && value >= 0

export function scaleRate(price: number | undefined, multiplier: number | undefined) {
  if (!validRate(price) || !validRate(multiplier)) return undefined
  const value = price * multiplier
  return validRate(value) ? value : undefined
}

export interface ResolvedPricing {
  official: TokenPrices
  effective: TokenPrices
  linear: boolean
  comparable: boolean
  uniformMultiplier: number | null
}

export function resolvePricing(
  quote?: ModelPricing,
  providerMultiplier?: number,
  available = true,
  mode: 'live' | 'mock' = 'live',
): ResolvedPricing {
  const linear = quote?.calculation !== 'nonlinear'
  const official: TokenPrices = {}
  const effective: TokenPrices = {}
  if (quote?.basis === 'mock' && mode === 'live')
    return { official, effective, linear, comparable: false, uniformMultiplier: null }
  for (const kind of tokenKinds) {
    if (quote?.notApplicable?.includes(kind)) continue
    const price = quote?.official[kind]
    if (validRate(price)) official[kind] = price
    if (!quote || !available || quote.basis !== (mode === 'mock' ? 'mock' : 'confirmed')) continue
    const override = quote.effectiveOverride?.[kind]
    const multiplier = quote.multipliers?.[kind] ?? quote.multiplier ?? providerMultiplier
    if (override !== undefined) {
      if (validRate(override)) effective[kind] = override
    } else if (!quote.multiplierKinds || quote.multiplierKinds.includes(kind)) {
      const value = scaleRate(price, multiplier)
      if (value !== undefined) effective[kind] = value
    }
  }
  const comparable =
    linear && [official.input, official.output, effective.input, effective.output].every(validRate)
  let uniformMultiplier: number | null = null
  if (comparable) {
    const ratios: number[] = []
    for (const kind of tokenKinds) {
      const base = official[kind]
      const actual = effective[kind]
      if (base === undefined && actual === undefined) continue
      if (base === 0 && actual === 0) continue
      if (!base || actual === undefined)
        return { official, effective, linear, comparable, uniformMultiplier: null }
      ratios.push(actual / base)
    }
    const first = ratios[0]
    if (
      validRate(first) &&
      ratios.every((rate) => Math.abs(first - rate) <= Math.max(rate, first) * Number.EPSILON * 8)
    )
      uniformMultiplier = first
  }
  return { official, effective, linear, comparable, uniformMultiplier }
}

export function publishedMixCost(quote: ModelPricing, totalTokens: number) {
  const mix = quote.publishedMix
  if (quote.calculation === 'nonlinear' || !mix || !validCount(totalTokens) || !validRate(mix.multiplier))
    return null
  if (![mix.inputShare, mix.cacheHitShare].every((share) => validRate(share) && share <= 1)) return null
  const { input, cachedInput, output } = quote.official
  if (!validRate(input) || !validRate(cachedInput) || !validRate(output)) return null
  const averageInput = (1 - mix.cacheHitShare) * input + mix.cacheHitShare * cachedInput
  const official = (totalTokens / million) * (mix.inputShare * averageInput + (1 - mix.inputShare) * output)
  const effective = official * mix.multiplier
  if (!validRate(official) || !validRate(effective)) return null
  return { official, effective, savings: official - effective }
}

export function priceAdvantage(multiplier: number | null) {
  if (!validRate(multiplier)) return null
  const capacity = 1 / multiplier
  const savings = (1 - multiplier) * 100
  return {
    multiplier,
    savings: Number.isFinite(savings) ? savings : null,
    capacity: Number.isFinite(capacity) ? capacity : null,
  }
}

export function tokenMultiplier(rates: ResolvedPricing, kind: TokenKind) {
  const base = rates.official[kind]
  const actual = rates.effective[kind]
  if (!rates.linear || !base || actual === undefined) return null
  const ratio = actual / base
  return validRate(ratio) ? ratio : null
}

function usageAtPrices(prices: TokenPrices, usage: Usage) {
  if (!Object.keys(prices).length || !validCount(usage.input) || !validCount(usage.output)) return null
  const costs = { input: 0, output: 0, cache: 0, total: 0 }
  for (const kind of tokenKinds) {
    const count = usage[kind] ?? 0
    if (!validCount(count)) return null
    if (count === 0) continue
    const rate = prices[kind]
    if (!validRate(rate)) return null
    const part = (count / million) * rate
    costs[kind === 'input' || kind === 'output' ? kind : 'cache'] += part
    costs.total += part
  }
  return validRate(costs.total) ? costs : null
}

export function estimateUsage(rates: ResolvedPricing, usage: Usage) {
  const official = rates.linear ? usageAtPrices(rates.official, usage) : null
  const effective = rates.linear ? usageAtPrices(rates.effective, usage) : null
  const savings = rates.comparable && official && effective ? official.total - effective.total : null
  return { official, effective, savings, percent: savingsPercentage(official?.total, savings) }
}

export function savingsPercentage(official: number | null | undefined, savings: number | null | undefined) {
  if (official == null || official <= 0 || savings == null) return null
  const percent = (savings / official) * 100
  return Number.isFinite(percent) ? percent : null
}

export function usageToCost(rates: ResolvedPricing, usage: Usage) {
  const { official, effective, savings, percent } = estimateUsage(rates, usage)
  return official && effective && savings !== null
    ? { official: official.total, effective: effective.total, savings, percent }
    : null
}

function capacityAtBudget(prices: TokenPrices, budget: number, inputPercent: number) {
  if (
    !validRate(budget) ||
    !validRate(inputPercent) ||
    inputPercent > 100 ||
    !validRate(prices.input) ||
    !validRate(prices.output)
  )
    return null
  const inputShare = inputPercent / 100
  const outputShare = (100 - inputPercent) / 100
  const weighted = inputShare * prices.input + outputShare * prices.output
  return capacityAtWeightedPrice(weighted, budget, inputPercent)
}

function capacityAtWeightedPrice(weighted: number, budget: number, inputPercent: number) {
  if (!validRate(weighted) || !validRate(budget)) return null
  const inputShare = inputPercent / 100
  const outputShare = (100 - inputPercent) / 100
  if (weighted === 0) return { kind: 'zero-rate' as const, weighted }
  const capacity = (budget / weighted) * million
  const input = Math.floor(capacity * inputShare)
  const output = Math.floor(capacity * outputShare)
  const total = input + output
  return validCount(total) ? { kind: 'finite' as const, total, input, output, weighted } : null
}

export function estimateBudget(rates: ResolvedPricing, budget: number, inputPercent: number) {
  const official = rates.linear ? capacityAtBudget(rates.official, budget, inputPercent) : null
  const effective = rates.linear ? capacityAtBudget(rates.effective, budget, inputPercent) : null
  return budgetComparison(official, effective, rates.comparable)
}

function budgetComparison(
  official: ReturnType<typeof capacityAtWeightedPrice>,
  effective: ReturnType<typeof capacityAtWeightedPrice>,
  comparable: boolean,
) {
  const ratio =
    comparable && official && effective?.kind === 'finite' ? official.weighted / effective.weighted : null
  return { official, effective, advantage: validRate(ratio) ? ratio : null }
}

/** Invert only the published input/output/cache mix, using its full-precision cost per million. */
export function publishedMixBudget(quote: ModelPricing, budget: number) {
  const price = publishedMixCost(quote, million)
  if (!price || !quote.publishedMix) return null
  const inputPercent = quote.publishedMix.inputShare * 100
  return budgetComparison(
    capacityAtWeightedPrice(price.official, budget, inputPercent),
    capacityAtWeightedPrice(price.effective, budget, inputPercent),
    true,
  )
}

export function budgetToTokens(rates: ResolvedPricing, budget: number, inputPercent: number) {
  const { official, effective } = estimateBudget(rates, budget, inputPercent)
  if (!rates.comparable || effective?.kind !== 'finite' || official?.kind !== 'finite') return null
  return {
    total: effective.total,
    input: effective.input,
    output: effective.output,
    officialEquivalent: official.total,
  }
}

export function readAmount(raw: string, integer = false): number | null {
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw.trim())) return null
  const value = Number(raw)
  return validRate(value) && (!integer || validCount(value)) ? value : null
}

export const cacheKinds: readonly TokenKind[] = tokenKinds.filter(kind => kind !== 'input' && kind !== 'output')
