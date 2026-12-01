import type { DocCategory, DocPage } from '../types/developer.ts'

// Locale-independent IDs tie sidebar, pagination, sibling pages and Markdown together.
const en = [
  [
    'getting-started',
    'getting-started',
    'start',
    'Getting started',
    'Create a platform key, choose a documented client and verify your first request against your account usage.',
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
    'Look up the address to enter in Cherry Studio and how Codex obtains its endpoint from an imported profile.',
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
  updatedAt: '2026-12-02',
}))
