import { integrations } from './integrations.ts'

const featuredTools = ['codex', 'claude-code', 'deepseek-harness', 'gemini', 'antigravity', 'hermes-agent']
export const homeTools = featuredTools.map(id => integrations.find(tool => tool.id === id)!)

export const homeFeatures = [
  { id: 'access' }, { id: 'cost', href: '#advantage' }, { id: 'billing', href: '/pricing' },
  { id: 'integration', href: '/integrations' }, { id: 'pricing', href: '/pricing' }, { id: 'status', href: '/status' },
] as const
export const quickStartSteps = [
  { id: 'key', value: 'YOUR_API_KEY' }, { id: 'endpoint', value: '' }, { id: 'request', value: 'YOUR_MODEL_ID' },
] as const
