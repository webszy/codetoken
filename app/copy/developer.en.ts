import type { DocCategory, IntegrationCategory, IntegrationStatus } from '../types/developer.ts'

export const toolCategories: Record<IntegrationCategory, string> = {
  'coding-agent': 'AI Coding Agents',
  editor: 'Code Editors',
  extension: 'IDE Extensions',
  client: 'API Clients',
}
export const toolStatuses: Record<IntegrationStatus, string> = {
  supported: 'Supported',
  documented: 'Guide available',
  experimental: 'Experimental',
  'coming-soon': 'Coming Soon',
  unavailable: 'Not integrated',
  unknown: 'Unknown',
}
export const docCategories: Record<DocCategory, string> = {
  start: 'Getting Started',
  reference: 'API Reference',
  models: 'Model Access',
  billing: 'Billing & Usage',
  help: 'Troubleshooting',
}
export const developerPages = {
  integrations: {
    title: 'AI Coding Tool Integrations | CodeToken',
    description:
      'Find setup guides for Codex, Claude Code, DeepSeek Harness, Hermes Agent and Cherry Studio, and check which tools have a CodeToken integration.',
  },
  calculator: {
    title: 'AI API Token Cost Calculator | CodeToken',
    description:
      'Calculate GPT and Claude token costs, compare documented CodeToken rates, and estimate the tokens your API budget can cover.',
  },
  docs: {
    title: 'CodeToken Documentation | CodeToken',
    description:
      'Set up your first client, look up gateway addresses and model IDs, and understand how your token usage is billed.',
  },
}
