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
      'Filter the model catalog by gateway availability to see documented GPT and Claude versions. Check the API platform for the exact models available to your key.',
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
      'Yes. Add CodeToken as a custom API provider in CC Switch or Magpie and choose a model available to your key.',
  },
  {
    id: 'claude-code',
    question: 'Can I use CodeToken with Claude Code?',
    answer:
      'The Claude Code guide covers custom API setup in CC Switch and Magpie. Check the endpoint, authentication method and model ID for your billing group first.',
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
      'System Status shows official API reports and incidents from each provider. Monitoring for requests through CodeToken is in development.',
  },
] as const
