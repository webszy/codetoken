export const calc = {
  units: { tokens: 'Tokens', K: 'K tokens', M: 'M tokens' },
  unit: 'Token unit',
  scope: 'Pricing tier',
  fixed: 'Published mix',
  budgetBasis: 'Budget assumptions',
  uncachedBasis: 'Uncached input and output',
  publishedTokens: 'Published CodeToken token estimate',
  total: 'Total tokens across requests',
  budgets: 'Preset budgets',
  inputCost: 'Uncached input',
  outputCost: 'Output',
  cacheCost: 'Cache reads and writes',
  breakdown: 'Cost by token category',
  compare: 'Official API cost comparison',
  officialTokens: 'Official token capacity',
  effectiveTokens: 'CodeToken token capacity',
  advantage: 'Token capacity per dollar',
  zero: 'No token-priced limit',
  unknown:
    'Itemized CodeToken prices are pending for this tier. The official estimate uses the provider’s published rates.',
  unavailable: 'This selection has no published rates to calculate with.',
  nonlinear: 'This tier needs a usage-specific quote. A linear estimate would omit billing conditions.',
  copy: 'Copy result',
  freeNote: 'A zero weighted token price gives no finite token limit from this budget.',
  fixedNote: 'Published CodeToken estimate',
  scopeLink: 'Open full calculator',
  faq: [
    {
      question: 'Why is the CodeToken result sometimes blank?',
      answer:
        'Each nonzero token category needs a documented channel price for the selected tier. The official estimate can use published provider prices independently.',
    },
    {
      question: 'What does the budget estimate assume?',
      answer:
        'The default uses your input and output shares, uncached input and a single pricing tier. A published mix uses its stated cache hit rate and blended multiplier. The token counts are rounded down to whole tokens for each category.',
    },
    {
      question: 'Can I use monthly token volume to select a context tier?',
      answer:
        'Check the context rule for each session. Split usage across its applicable tiers before combining the estimates.',
    },
  ],
} as const
