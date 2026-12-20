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
    lines: ['More **tokens**. Less **cost**.', 'Your **CodeToken** is Here'],
    description:
      'Set up Codex with a CodeToken key, compare GPT and Claude API rates, and estimate what your next coding task will cost.',
    pricing: 'Explore Pricing',
    endpoint: 'Gateway host',
    copy: 'Copy endpoint',
    copied: 'Copied!',
    copyFailed: 'Select and copy the endpoint',
    clients: 'Setup guides',
    otherTools: 'Other coding tools',
    gateway: 'API Gateway',
    providers: 'Model providers',
    request: 'Request',
    response: 'Response',
    diagram:
      'Conceptual request flow. A client sends a request through CodeToken to a model provider and receives a response.',
  },
  clients: { title: 'Providers & coding tools', providers: 'AI providers', tools: 'Developer tools' },
  toolProfiles: {
    'deepseek-harness': {
      name: 'DeepSeek Harness',
      description: 'Build an agent with DeepSeek’s open-source harness and extend it with plugins.',
    },
    gemini: {
      name: 'Gemini',
      description: 'Ask Google’s AI assistant to explain a code snippet or help debug an error.',
    },
    antigravity: {
      name: 'Google Antigravity',
      description: 'Work with coding agents to plan, implement and verify changes to a project.',
    },
    'hermes-agent': {
      name: 'Hermes Agent',
      description: 'Run the Nous Research agent in your terminal and reuse skills across tasks.',
    },
  },
  advantage: {
    eyebrow: 'OpenAI API · Standard',
    accent: 'token pricing.',
    description: 'Prices are in US dollars per million tokens. Input length determines the rate for the entire request.',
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
      title: 'Pricing by context length',
      description: 'Compare input, output and cache prices for short and long requests.',
    },
    billing: {
      title: 'Pay as you go',
      description: 'Prepay on the API platform. Model usage draws from that balance.',
    },
    integration: {
      title: 'Developer-friendly integration',
      description: 'Find the endpoint and API key settings for your client in its CodeToken setup guide.',
    },
    pricing: {
      title: 'Transparent pricing',
      description: 'Compare uncached input, output, and supported cache rates per million tokens.',
    },
    status: {
      title: 'Service visibility',
      description: 'Check official API status and incident reports from AI providers.',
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
  integrations: { eyebrow: 'Tool directory', title: 'Choose your', accent: 'coding tools.' },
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
  'haiku-short': {
    label: 'Standard · ≤100K input', note: 'Global Claude API rates for prompts with up to 100,000 tokens.',
  },
  'haiku-long': {
    label: 'Long · >100K input', note: 'Above 100,000 prompt tokens, the higher rates apply to both input and output.',
  },
  live: {
    label: 'Official USD per minute', note: 'Billed by the second. Where supported, the video rate includes audio. Backend model and tool charges are separate.',
  },
  image: {
    label: 'Official USD per 1M tokens', note: 'Standard image generation and editing rates. Count text and image tokens separately.',
  },
  'astra-short': {
    label: 'Short · ≤272K input', note: 'Standard rates for requests with up to 272,000 input tokens.',
  },
  'astra-long': {
    label: 'Long · >272K input', note: 'Above 272,000 input tokens, long-context rates apply to the entire request.',
  },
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
  cacheWrite30m: 'Cache write (30 min)',
  cacheWrite12h: 'Cache write (12 hr)',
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
