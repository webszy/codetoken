const gatewayOrigin = 'https://api.codetoken.cloud'

// Standard path examples for custom providers. Channel-specific settings take precedence.
export const clientEndpoints = {
  codex: { mode: 'custom', baseUrl: `${gatewayOrigin}/v1` },
  'claude-code': { mode: 'custom', baseUrl: gatewayOrigin },
  'cherry-studio': { mode: 'address', baseUrl: gatewayOrigin },
} as const

export const site = {
  name: 'CodeToken',
  url: 'https://codetoken.cloud',
  gatewayOrigin,
  platformUrl: 'https://api.codetoken.cloud',
  guideUrl: 'https://app.notion.com/p/webszy/CodeToken-38f306e2c52f80a8b056ca46d90111ff',
  logo: '/favicon.svg',
  locale: 'en',
  title: 'CodeToken — AI API Gateway for Coding Tools',
  description: 'Explore coding tools including Codex and Claude Code. Compare GPT and Claude API prices, estimate token costs, and find verified CodeToken setup guides.',
  themeColor: '#05060b',
} as const

export type SiteConfig = typeof site
