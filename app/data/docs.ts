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
    'Compare the base URLs for custom providers in CC Switch and Magpie with the API address used by Cherry Studio.',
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
  updatedAt: ['getting-started', 'codex-app', 'claude-code', 'authentication', 'base-url', 'supported-models', 'errors', 'troubleshooting'].includes(id)
    ? '2026-12-20'
    : '2026-12-02',
}))
