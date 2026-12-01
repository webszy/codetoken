import type { Provider } from '../types/catalog.ts'

import { catalogSource } from './catalog-source.ts'

const brands: Omit<Provider, 'status' | 'defaultMultiplier'>[] = [
  {
    id: 'openai',
    slug: 'openai',
    name: 'OpenAI',
    family: 'GPT',
    logo: '/assets/brands/openai.svg',
    websiteUrl: 'https://openai.com',
    officialStatusUrl: 'https://status.openai.com/',
    pricingUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'anthropic',
    slug: 'anthropic',
    name: 'Anthropic',
    family: 'Claude',
    logo: '/assets/brands/anthropic.svg',
    websiteUrl: 'https://www.anthropic.com',
    officialStatusUrl: 'https://status.claude.com/',
    pricingUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'deepseek',
    slug: 'deepseek',
    name: 'DeepSeek',
    family: 'DeepSeek',
    logo: '/assets/brands/deepseek.svg',
    websiteUrl: 'https://www.deepseek.com',
    officialStatusUrl: 'https://status.deepseek.com/',
    pricingUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
]

export const providers: Provider[] = brands.map((brand) => ({
  ...brand,
  status: 'unknown',
  ...catalogSource.providerTerms[brand.id],
}))
