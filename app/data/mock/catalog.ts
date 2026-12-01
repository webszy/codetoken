import { sampleModelCopy } from '../../copy/catalog.ts'
import type { CatalogSource } from '../catalog-source'

// Synthetic fixtures for the preview. Sample model IDs are local catalog keys only.
export const mockCatalog: CatalogSource = {
  mode: 'mock',
  updatedAt: '2026-12-02',
  providerTerms: {
    openai: { status: 'available', defaultMultiplier: 0.15 },
    anthropic: { status: 'available' },
    deepseek: { status: 'unknown' },
  },
  models: [
    { id: 'sample-gpt', slug: 'sample-gpt', description: sampleModelCopy['sample-gpt'], providerId: 'openai', name: 'GPT sample', status: 'available' },
    {
      id: 'sample-codex',
      slug: 'sample-codex', description: sampleModelCopy['sample-codex'],
      providerId: 'openai',
      name: 'Codex sample',
      status: 'available',
    },
    {
      id: 'sample-claude',
      slug: 'sample-claude', description: sampleModelCopy['sample-claude'],
      providerId: 'anthropic',
      name: 'Claude sample',
      status: 'available',
    },
    {
      id: 'sample-deepseek',
      slug: 'sample-deepseek', description: sampleModelCopy['sample-deepseek'],
      providerId: 'deepseek',
      name: 'DeepSeek sample',
      status: 'unknown',
    },
  ],
  pricing: [
    {
      id: 'sample-gpt-standard',
      modelId: 'sample-gpt',
      scopeKey: 'standard',
      currency: 'USD',
      unit: '1M_TOKENS',
      basis: 'mock',
      official: { input: 4, output: 16, cachedInput: 1 },
    },
    {
      id: 'sample-codex-standard',
      modelId: 'sample-codex',
      scopeKey: 'standard',
      currency: 'USD',
      unit: '1M_TOKENS',
      basis: 'mock',
      official: { input: 2.5, output: 10 },
      multiplier: 0.4,
    },
    {
      id: 'sample-claude-standard',
      modelId: 'sample-claude',
      scopeKey: 'standard',
      currency: 'USD',
      unit: '1M_TOKENS',
      basis: 'mock',
      official: { input: 8, output: 24, cachedInput: 0.8, cacheWrite: 10, cacheWrite1h: 16 },
      multiplier: 0.5,
      effectiveOverride: { cacheWrite: 3 },
    },
  ],
}
