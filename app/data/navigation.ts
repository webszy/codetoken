import { providers } from './providers'
import { site } from './site'

interface NavItem { href: string; key?: string; name?: string }
const entry = (key: string, href: string): NavItem => ({ key, href })
export const modelsNav = [entry('nav.allModels', '/models'), entry('nav.allProviders', '/providers'), ...providers.map(p => ({ name: p.name, href: `/providers/${p.slug}` }) as NavItem)]
export const primaryNav = ['pricing', 'models', 'integrations', 'calculator', 'status', 'docs'].map(id => entry(`nav.${id}`, `/${id}`))
export const footerNav = [
  { key: 'nav.product', links: [entry('nav.pricing', '/pricing'), entry('nav.aiModels', '/models'), entry('nav.aiProviders', '/providers')] },
  { key: 'nav.aiProviders', links: providers.map(p => ({ name: `${p.id === 'anthropic' ? 'Claude' : p.name} API`, href: `/providers/${p.slug}` }) as NavItem) },
  { key: 'nav.developers', links: [entry('docs.documentation', '/docs'), entry('nav.apiPlatform', site.platformUrl), entry('guides.quickStart', '/docs/getting-started'), entry('nav.integrations', '/integrations')] },
  { key: 'nav.resources', links: [entry('calculator.shortTitle', '/calculator'), entry('nav.systemStatus', '/status'), entry('common.faq', '/#faq')] },
]
