const gatewayOrigin = 'https://api.codetoken.cloud'

// Address entered by the user in each documented client. Imported profiles supply their own fields.
export const clientEndpoints = {
  codex: { mode: 'profile' },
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
  description: 'Set up Codex and Cherry Studio with the CodeToken AI API gateway. Find documented GPT and Claude models, explore token costs and configure your coding client.',
  themeColor: '#05060b',
} as const

export type SiteConfig = typeof site
