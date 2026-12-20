export const tokenKinds = ['input', 'output', 'cachedInput', 'cacheWrite', 'cacheWrite1h', 'cacheWrite30m', 'cacheWrite12h'] as const
export type TokenKind = (typeof tokenKinds)[number]
export type TokenPrices = Partial<Record<TokenKind, number>>
export type Usage = Record<'input' | 'output', number> & TokenPrices

/** One model and billing scope. Nonlinear or overlapping charges require a separate estimator. */
export interface ModelPricing {
  id: string
  modelId: string
  scopeKey: string
  calculation?: 'linear' | 'nonlinear'
  /** Opt in only when this tier represents the same standard service and billing group. */
  comparisonGroup?: 'standard'
  currency: 'USD'
  unit: '1M_TOKENS' | 'MINUTE'
  official: TokenPrices
  /** Separate units and modalities must never be priced as ordinary text tokens. */
  media?:
    | { kind: 'live'; audio: number; video?: number; standby: number }
    | { kind: 'image'; textInput: number; cachedText: number; imageInput: number; cachedImage: number; imageOutput: number }
  basis: 'confirmed' | 'mock' | 'pending'
  multiplier?: number
  /** The multiplier only applies to the token kinds covered by its source. */
  multiplierKinds?: readonly TokenKind[]
  multipliers?: TokenPrices
  effectiveOverride?: TokenPrices
  notApplicable?: readonly TokenKind[]
  /** A published illustration for this exact mix, independent of itemized gateway billing. */
  publishedMix?: {
    inputShare: number
    cacheHitShare: number
    multiplier: number
    sourceUrl: string
  }
  sourceUrl?: string
  gatewaySourceUrl?: string
  /** Record verification separately from a source's effective date. */
  checkedAt?: string
  updatedAt?: string
}
