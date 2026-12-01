import { computed, reactive, watch } from 'vue'
import { cacheKinds, type ResolvedPricing } from '../lib/pricing.ts'
import type { TokenKind } from '../types/pricing.ts'

export function useCalculatorAmounts(initial: Record<TokenKind, string>, rates: () => ResolvedPricing | undefined) {
  const amounts = reactive({ ...initial })
  const fields = computed<TokenKind[]>(() => {
    const prices = rates()
    return ['input', 'output', ...cacheKinds.filter(kind =>
      prices?.official[kind] !== undefined || prices?.effective[kind] !== undefined,
    )]
  })
  watch(fields, supported => {
    for (const kind of cacheKinds) {
      if (!supported.includes(kind)) amounts[kind] = '0'
    }
  }, { immediate: true })
  return { amounts, fields }
}
