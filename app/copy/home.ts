import type { TokenKind } from '../types/pricing.ts'

export interface SectionCopy {
  eyebrow?: string
  title: string
  accent?: string
  description?: string
}

export const home = {
  hero: {
    eyebrow: 'The API gateway for AI coding',
    title: 'More tokens. Less cost.',
    lines: ['More tokens.', 'Less cost.'],
    description:
      'Use Codex or Cherry Studio with a CodeToken key. Compare model rates, plan your token budget, and pay as you go.',
    pricing: 'Explore Pricing',
    endpoint: 'Gateway host',
    copy: 'Copy endpoint',
    copied: 'Copied!',
    copyFailed: 'Select and copy the endpoint',
    clients: 'Clients',
    gateway: 'API Gateway',
    providers: 'Model providers',
    request: 'Request',
    response: 'Response',
    diagram:
      'Conceptual request flow. A client sends a request through CodeToken to a model provider and receives a response.',
  },
  clients: { title: 'Providers & coding tools', providers: 'AI providers', tools: 'Developer tools' },
  advantage: {
    eyebrow: 'Pricing advantage',
    title: 'What your token',
    accent: 'budget buys.',
    description: 'Compare the same model and token mix at standard API rates.',
  },
  capacityNote:
    'Capacity assumes the same model, token mix, and linear rates. Your API platform group determines billing.',
  features: { eyebrow: 'Platform features', title: 'Built for your', accent: 'coding workflow.' },
  featureCards: {
    access: {
      title: 'Unified API access',
      description:
        'Connect supported clients to one gateway endpoint using the protocol each client expects.',
    },
    cost: {
      title: 'Lower API costs',
      description: 'Explore how model-specific gateway rates change the cost of the same token usage.',
    },
    billing: {
      title: 'Pay as you go',
      description: 'Prepay on the API platform. Model usage draws from that balance.',
    },
    integration: {
      title: 'Developer-friendly integration',
      description: 'Find verified client settings for Codex and Cherry Studio.',
    },
    pricing: {
      title: 'Transparent pricing',
      description: 'Compare uncached input, output, and supported cache rates per million tokens.',
    },
    status: {
      title: 'Service visibility',
      description: 'Check gateway availability separately from upstream provider status.',
    },
  },
  models: { eyebrow: 'AI providers', title: 'Explore the', accent: 'model families.' },
  start: { eyebrow: 'Quick start', title: 'From API key to', accent: 'first request.' },
  steps: {
    key: {
      title: 'Get your API key',
      text: 'Visit the CodeToken API platform and create your API key.',
      art: 'API key',
    },
    endpoint: {
      title: 'Configure your endpoint',
      text: 'Set the endpoint and API key in your tool. Follow its setup guide for the protocol and base path.',
      art: 'API endpoint',
    },
    request: {
      title: 'Start coding',
      text: 'Choose a model available to your API key and send your first request.',
      art: 'Model selection',
    },
  },
  integrations: { eyebrow: 'Integrations', title: 'Use the tools', accent: 'you build with.' },
  calculator: {
    eyebrow: 'Cost calculator',
    title: 'Plan your',
    accent: 'token budget.',
    description: 'Estimate usage costs or see how far a budget can go.',
  },
  pricing: {
    eyebrow: 'API pricing',
    title: 'Compare',
    accent: 'model rates.',
    description: 'Prepaid, usage-based pricing in USD per million tokens.',
  },
  faq: { title: 'Frequently asked', accent: 'questions' },
  contact: {
    title: 'More tokens for your',
    accent: 'next build.',
    description: 'Get started with CodeToken and access supported AI models through a single API gateway.',
  },
} as const

export const scopeCopy: Record<string, { label: string; note: string }> = {
  'standard-gpt': {
    label: 'Standard · ≤272K input', note: 'Global standard processing, up to 272,000 input tokens per prompt. A longer prompt changes the tier for the entire session. OpenAI adds 10% for regional processing. Tool fees are separate.',
  },
  'long-gpt': {
    label: 'Long context · >272K input', note: 'Global standard processing. A prompt above 272,000 input tokens changes input and output prices for the entire session. OpenAI adds 10% for regional processing. Tool fees are separate.',
  },
  'standard-claude': {
    label: 'Standard · global', note: 'Standard global Claude API pricing across the native context window. Anthropic adds 10% for US-only inference. Batch, tools and other service modes have their own pricing.',
  },
  standard: {
    label: 'Standard text',
    note: 'Linear text-token pricing. Usage may span multiple requests. Tool fees and other tiers are excluded.',
  },
}

export const tokenLabels: Record<TokenKind, string> = {
  input: 'Uncached input',
  output: 'Output',
  cachedInput: 'Cached input',
  cacheWrite: 'Cache write (5 min)',
  cacheWrite1h: 'Cache write (1 hr)',
}
export const labels = {
  key: 'Get API Key',
  modelPending: 'Model list pending',
  pricingPending: 'Gateway pricing pending',
  model: 'Model',
  category: 'Token category',
  tokens: 'tokens',
  priceTable: 'Model price comparison',
  provider: 'Provider',
  multiplier: 'Multiplier',
  byKind: 'By token type',
  mock: 'Sample data',
  mockNote: 'Model names and rates are examples for this preview.',
  official: 'Official API',
  gateway: 'CodeToken',
  unit: 'USD / 1M tokens',
  source: 'Official pricing',
  tableNote:
    'Input columns show uncached tokens. A dash indicates an unavailable or inapplicable rate. Each rate applies to the listed model and pricing scope.',
  inputPrice: 'Official input',
  outputPrice: 'Official output',
  gatewayInput: 'CodeToken input',
  gatewayOutput: 'CodeToken output',
  mode: 'Calculation mode',
  usageMode: 'Usage to cost',
  budgetMode: 'Budget to tokens',
  inputNote: 'Count each input token once, in its uncached, cache-read, or cache-write category.',
  budgetNote: 'Assumes uncached input and output only. Both capacities use the same budget and mix.',
  amountsInvalid:
    'Enter valid nonnegative amounts. Token counts must be whole numbers within the supported range.',
  budgetInvalid: 'Enter a valid budget and input share from 0 to 100. A positive weighted rate is required.',
  budget: 'Budget (USD)',
  inputShare: 'Input share (%)',
  outputShare: 'Output share',
  officialCost: 'Official API cost',
  effectiveCost: 'CodeToken API cost',
  estimatedSavings: 'Estimated savings',
  savingsPercentage: 'Savings percentage',
  inputTokens: 'Estimated input tokens',
  outputTokens: 'Estimated output tokens',
  estimateNote: 'Planning estimate. Final charges appear on the API platform.',
} as const
