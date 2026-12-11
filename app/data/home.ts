import { integrations } from './integrations.ts'

export const homeTools = [
  ...integrations.filter(tool => tool.id === 'codex' || tool.id === 'claude-code'),
  { id: 'deepseek-harness', logo: '/assets/brands/deepseek.svg', websiteUrl: 'https://github.com/deepseek-ai/deepseek-harness' },
  { id: 'gemini', logo: '/assets/brands/gemini.svg', websiteUrl: 'https://gemini.google.com/' },
  { id: 'antigravity', logo: '/assets/brands/antigravity.svg', websiteUrl: 'https://antigravity.google/' },
  { id: 'hermes-agent', logo: '/assets/brands/hermesagent.svg', websiteUrl: 'https://hermesagent.com/' },
] as const

export const homeFeatures = [
  { id: 'access' }, { id: 'cost', href: '#advantage' }, { id: 'billing', href: '/pricing' },
  { id: 'integration', href: '/integrations' }, { id: 'pricing', href: '/pricing' }, { id: 'status', href: '/status' },
] as const
export const quickStartSteps = [
  { id: 'key', value: 'YOUR_API_KEY' }, { id: 'endpoint', value: '' }, { id: 'request', value: 'YOUR_MODEL_ID' },
] as const
