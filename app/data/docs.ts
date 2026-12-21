import type { DocCategory, DocPage } from '../types/developer.ts'

// Locale-independent IDs tie sidebar, pagination, sibling pages and Markdown together.
const en = [
  [
    'getting-started',
    'getting-started',
    'start',
    'Your first CodeToken request',
    'Create an API key, choose a client and check your first request in the platform usage log.',
  ],
  [
    'codex-app',
    'codex-app',
    'start',
    'Set up Codex App',
    'Add CodeToken as a custom API provider in CC Switch or Magpie, then verify the model and key used by Codex App.',
  ],
  [
    'claude-code',
    'claude-code',
    'start',
    'Set up Claude Code',
    'Set up a custom API in CC Switch or Magpie and check the active model in a new Claude Code session.',
  ],
  [
    'deepseek-harness',
    'deepseek-harness',
    'start',
    'Set up DeepSeek Harness',
    'Connect DeepSeek Harness through a custom model API, an optional community plugin or a local Magpie gateway. Check which key and model handled the request.',
  ],
  [
    'hermes-agent',
    'hermes-agent',
    'start',
    'Add a custom endpoint to Hermes Agent',
    'Use hermes model or config.yaml to set a custom base URL, API key and model ID in Hermes Agent, then verify a new session.',
  ],
  [
    'authentication',
    'authentication',
    'start',
    'API key authentication',
    'Find the right key, select API-key sign-in and check which credential your client is using.',
  ],
  [
    'base-url',
    'base-url',
    'reference',
    'Gateway address and client endpoints',
    'Compare base URLs for CC Switch, Magpie, DeepSeek Harness, Hermes Agent and Cherry Studio.',
  ],
  [
    'supported-models',
    'supported-models',
    'models',
    'Finding a supported model',
    'Match a gateway model ID to your client and check the models returned for your key.',
  ],
  [
    'pricing',
    'billing/pricing',
    'billing',
    'How API pricing works',
    'Read a pricing tier, distinguish official and channel rates, and interpret a published cost comparison.',
  ],
  [
    'token-usage',
    'billing/token-usage',
    'billing',
    'Counting token usage',
    'Separate new input, cache reads, cache writes and generated output before estimating the cost of a session.',
  ],
  [
    'errors',
    'errors',
    'help',
    'Diagnosing request errors',
    'Check the credential, account balance, selected model and network when a client request fails.',
  ],
  [
    'troubleshooting',
    'troubleshooting',
    'help',
    'Troubleshooting client setup',
    'Recover a missing model list or an inactive client profile and gather the details needed for support.',
  ],
] as const satisfies readonly (readonly [string, string, DocCategory, string, string])[]

export const docs: DocPage[] = en.map(([id, slug, category, title, description]) => ({
  id,
  slug,
  category,
  title,
  description,
  status: 'published',
  indexable: true,
  updatedAt: ['getting-started', 'deepseek-harness', 'hermes-agent', 'base-url'].includes(id)
    ? '2026-12-21'
    : ['pricing', 'token-usage'].includes(id) ? '2026-12-02' : '2026-12-20',
}))
