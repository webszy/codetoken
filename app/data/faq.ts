export const faqItems = [
  {
    id: 'overview',
    question: 'What is CodeToken?',
    answer:
      'CodeToken is a multi-model API gateway for developers using coding tools such as Codex and Claude Code.',
  },
  {
    id: 'pricing',
    question: 'How does CodeToken pricing work?',
    answer:
      'You prepay on the API platform and use that balance for model requests. Rates depend on your model, billing group, and the types of tokens used.',
  },
  {
    id: 'multiplier',
    question: 'What does the price multiplier mean?',
    answer:
      'Multiply the official rate for a billing category by the applicable multiplier to estimate its gateway rate. Check the pricing scope and any category-specific rates.',
  },
  {
    id: 'models',
    question: 'Which AI models are supported?',
    answer:
      'The model catalog lists the GPT and Claude releases named in the CodeToken guide. Check the API platform for the models available to your key.',
  },
  {
    id: 'key',
    question: 'How do I get an API key?',
    answer:
      'Choose Get API Key to open the CodeToken API platform, where you can create and manage your keys.',
  },
  {
    id: 'codex',
    question: 'Can I use CodeToken with Codex?',
    answer:
      'Yes. The CodeToken setup guide covers the Codex client and CLI. Follow its endpoint and key settings for your client.',
  },
  {
    id: 'claude-code',
    question: 'Can I use CodeToken with Claude Code?',
    answer:
      'CodeToken lists Claude Code. Its client-specific endpoint, authentication settings and exact model IDs still need verification before we can publish a setup guide.',
  },
  {
    id: 'subscription',
    question: 'Does CodeToken require a monthly subscription?',
    answer: 'Pay-as-you-go access uses prepaid credits and does not require a monthly subscription.',
  },
  {
    id: 'calculator',
    question: 'How can I estimate my API costs?',
    answer:
      'Choose a priced model in the calculator and enter token counts by category. You can also enter a budget and an input share to estimate token capacity.',
  },
  {
    id: 'availability',
    question: 'Where can I check service availability?',
    answer:
      'System Status shows gateway telemetry, access through CodeToken and official API component reports. Unknown means the source has yet to confirm the service state.',
  },
] as const
