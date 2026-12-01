import type { Availability, Capability, ProviderId } from '../types/catalog.ts'

export interface Faq {
  question: string
  answer: string
}
export interface PageText {
  title: string
  description: string
}
interface EntityText {
  description: string
  seo: PageText
  faq: Faq[]
}
interface ProviderText extends EntityText {
  heading: string
  overview: string
  access: string
}
interface ModelText extends EntityText {
  uses: string[]
}

export const pages = {
  pricing: {
    title: 'AI API Pricing — Compare Model Costs | CodeToken',
    description:
      'Compare GPT and Claude token prices, cache tiers and published cost estimates. Check which CodeToken rates are available for your workload.',
  },
  providers: {
    title: 'AI Model Providers — Provider Directory | CodeToken',
    description:
      'Browse the OpenAI, Anthropic and DeepSeek provider directory. Find documented gateway access, model families and official pricing references.',
  },
  models: {
    title: 'AI Models — Developer Model Catalog | CodeToken',
    description:
      'Find GPT and Claude models listed by CodeToken. Filter by provider or native capability and compare token prices for your coding workflow.',
  },
} satisfies Record<string, PageText>

export const availabilityText: Record<Availability, string> = {
  available: 'Available',
  'coming-soon': 'Coming Soon',
  unknown: 'Availability unconfirmed',
  unavailable: 'Unavailable',
}
export const capabilityText: Record<Capability, string> = {
  reasoning: 'Reasoning',
  tools: 'Tool calling',
  streaming: 'Streaming',
  vision: 'Vision input',
  'structured-output': 'Structured output',
}

export const providerText: Record<ProviderId, ProviderText> = {
  openai: {
    heading: 'OpenAI API',
    description: 'Explore GPT models for code generation, debugging and reasoning in Codex.',
    overview:
      'Codex can use a CodeToken key to work with a repository. Choose a GPT version first, then check the input length of your requests. Longer prompts can change the official price of the entire session.',
    access:
      'The CodeToken guide covers importing a Codex profile through CC Switch. It also documents the OpenAI-compatible client format in Cherry Studio.',
    seo: {
      title: 'OpenAI API Pricing & Models | CodeToken',
      description:
        'Explore GPT models listed for Codex, compare standard and long-context OpenAI prices, and find the CodeToken client configuration guide.',
    },
    faq: [
      {
        question: 'How do I select a GPT model in Codex?',
        answer:
          'Create a key on the API platform, import its Codex configuration as described in the setup guide, then select one of the listed GPT model IDs.',
      },
      {
        question: 'What changes when a GPT prompt crosses the context threshold?',
        answer:
          'OpenAI applies long-context pricing to the full session. Each GPT price table lists the threshold and the official rates on either side.',
      },
      {
        question: 'Does my Codex profile determine my token price?',
        answer:
          'The API platform assigns the billing group to your key. Check that group before estimating production costs.',
      },
    ],
  },
  anthropic: {
    heading: 'Claude API',
    description:
      'Browse Claude Sonnet and Opus releases and compare the cost of reading and writing a prompt cache.',
    overview:
      'Claude pricing distinguishes newly submitted text, generated text and reusable prompt prefixes. Cache lifetime matters when a coding session reuses a long set of instructions.',
    access:
      'The CodeToken guide lists Claude Code and the Claude releases in this directory. Select the exact model offered to your key on the API platform.',
    seo: {
      title: 'Claude API Pricing & Models | CodeToken',
      description:
        'Find Claude Opus and Sonnet releases in the CodeToken guide, review cache-read and cache-write pricing, and check Claude Code access.',
    },
    faq: [
      {
        question: 'Where do I choose a Claude release?',
        answer:
          'Open the API platform with your CodeToken key and check the model selector for your channel. The model cards here link to the releases named in the setup guide.',
      },
      {
        question: 'How does a cache write differ from a cache read?',
        answer:
          'Anthropic lists separate prices for creating a reusable prefix and reading it later. The five-minute and one-hour write prices appear in each model’s pricing breakdown.',
      },
      {
        question: 'Where can I configure Claude Code?',
        answer:
          'The platform guide names Claude Code. Its client-specific authentication settings and exact gateway model IDs are awaiting confirmation. The integrations directory records the guide status.',
      },
    ],
  },
  deepseek: {
    heading: 'DeepSeek API',
    description:
      'Check the publication status of DeepSeek access and consult the provider’s token pricing reference.',
    overview:
      'DeepSeek publishes separate token rates for a cache hit and a cache miss. Those upstream prices describe its own API. CodeToken has yet to publish a DeepSeek model listing or a channel rate in its public guide.',
    access:
      'A CodeToken endpoint, protocol and model ID for a DeepSeek request still need confirmation. The provider’s pricing reference is available below.',
    seo: {
      title: 'DeepSeek API Pricing & Models | CodeToken',
      description:
        'Check DeepSeek gateway availability on CodeToken, find the official DeepSeek pricing reference, and see whether gateway model IDs have been published.',
    },
    faq: [
      {
        question: 'Can I select a DeepSeek model through CodeToken?',
        answer:
          'The public CodeToken setup guide does not list a DeepSeek model. Check the model list on the API platform for your key.',
      },
      {
        question: 'Which DeepSeek price can I verify?',
        answer:
          'DeepSeek’s own pricing page lists its API charges. A CodeToken channel price and billing multiplier are still unconfirmed.',
      },
      {
        question: 'Is there a DeepSeek client example?',
        answer:
          'A gateway example requires a confirmed model ID and request format. Check this directory for a published setup once those details are available.',
      },
    ],
  },
}

export const modelText: Record<string, ModelText> = {
  'openai-gpt-5-5': {
    description:
      'Use GPT-5.5 in Codex for reasoning across code, tests and design documents. Its input length determines the official pricing tier.',
    seo: {
      title: 'GPT-5.5 API Pricing & Access | CodeToken',
      description:
        'Find GPT-5.5 access in Codex, compare standard and long-context prices, and estimate the published token mix for a coding session.',
    },
    uses: [
      'Trace a failing test across its implementation and fixtures.',
      'Review a multi-file change against its design document.',
    ],
    faq: [
      {
        question: 'Can I change the cache-hit share in the GPT-5.5 published estimate?',
        answer:
          'The published comparison fixes the input, output and cache-hit shares. You can scale the total volume. A custom mix needs itemized channel rates.',
      },
      {
        question: 'Which GPT-5.5 ID does CodeToken list?',
        answer: 'The setup guide lists gpt-5.5. Select it in a Codex profile configured for the gateway.',
      },
    ],
  },
  'openai-gpt-5-4': {
    description:
      'GPT-5.4 supports reasoning over text and code. Its standard and long-context rates let you budget separately for short patches and repository-scale prompts.',
    seo: {
      title: 'GPT-5.4 API Pricing & Access | CodeToken',
      description:
        'Configure GPT-5.4 in Codex for patch review or refactoring and compare its official input, output and long-context token rates.',
    },
    uses: [
      'Draft a refactoring plan from a set of related files.',
      'Review a small patch with its regression test.',
    ],
    faq: [
      {
        question: 'When does a GPT-5.4 session use long-context rates?',
        answer:
          'A prompt above 272,000 input tokens triggers OpenAI’s long-context pricing for the full session. Check both tiers when estimating long repository prompts.',
      },
      {
        question: 'Can I use the GPT-5.5 comparison for GPT-5.4?',
        answer:
          'GPT-5.4 has its own official rates. An effective channel rate for this version must be confirmed separately.',
      },
    ],
  },
  'anthropic-opus-4-8': {
    description:
      'Claude Opus 4.8 can work through multi-step coding tasks with a reusable project brief. Its official price distinguishes cache reads from both write durations.',
    seo: {
      title: 'Claude Opus 4.8 API Pricing & Access | CodeToken',
      description:
        'Review Claude Opus 4.8 access in the CodeToken guide, official prompt-cache rates and costs to consider for repeated code reviews.',
    },
    uses: [
      'Review successive patches against a shared architecture brief.',
      'Investigate a failure using traces and implementation notes.',
    ],
    faq: [
      {
        question: 'Which baseline should I use for Opus 4.8?',
        answer:
          'The table uses Anthropic’s published Opus 4.8 rates. CodeToken’s older comparison used a different official baseline, so its blended result cannot price this workload.',
      },
    ],
  },
  'anthropic-opus-4-7': {
    description:
      'Claude Opus 4.7 is an option for reviewing a code change alongside design material. Check the provider specification before sizing long inputs.',
    seo: {
      title: 'Claude Opus 4.7 API Pricing & Access | CodeToken',
      description:
        'Find the Claude Opus 4.7 listing for CodeToken, compare cache durations, and plan usage for repeated design and code reviews.',
    },
    uses: [
      'Compare an implementation with a design specification.',
      'Review an updated patch using the same project context.',
    ],
    faq: [
      {
        question: 'How do I budget for repeated Opus 4.7 reviews?',
        answer:
          'Count a cache write when storing a reusable prefix and a cache read when reusing it. Price the changed patch and the response separately.',
      },
    ],
  },
  'anthropic-opus-4-6': {
    description:
      'Claude Opus 4.6 can reason over existing code and lengthy technical documents. Its reference prices cover both short-lived and hour-long prompt caches.',
    seo: {
      title: 'Claude Opus 4.6 API Pricing & Access | CodeToken',
      description:
        'Check Claude Opus 4.6 access through CodeToken and compare official input, output and cache prices when assessing a code migration.',
    },
    uses: [
      'Plan the order of changes in a code migration.',
      'Summarize dependencies described across technical documents.',
    ],
    faq: [
      {
        question: 'Which Opus 4.6 tokens count as uncached input?',
        answer:
          'New input outside a cache read or write belongs in the uncached input field. Keep each category separate when using the calculator.',
      },
    ],
  },
  'anthropic-sonnet-5': {
    description:
      'Claude Sonnet 5 offers a separate price point for routine coding work. Compare its read, write and generation costs for repeated requests.',
    seo: {
      title: 'Claude Sonnet 5 API Pricing & Access | CodeToken',
      description:
        'Explore Claude Sonnet 5 in the CodeToken model guide, inspect its official token prices and budget for test writing or code explanation.',
    },
    uses: ['Draft tests for a documented function.', 'Explain a patch for a release note.'],
    faq: [
      {
        question: 'Can I budget Sonnet 5 work using an Opus rate?',
        answer:
          'Sonnet 5 has its own input, output and cache prices. Choose the Sonnet entry and confirm its gateway group in the API platform.',
      },
    ],
  },
}

export const billingTerms: Faq[] = [
  {
    question: 'Input tokens',
    answer:
      'New text sent to the model. Count uncached input separately from any tokens billed as cache writes or reads.',
  },
  {
    question: 'Output tokens',
    answer: 'Tokens generated by the model. Use the output count reported for the request.',
  },
  {
    question: 'Cached input tokens',
    answer:
      'Previously stored input reused in a request. The provider can publish a distinct cache-read rate.',
  },
  {
    question: 'Cache write tokens',
    answer:
      'Input used to create or refresh a reusable prompt prefix. A provider may price the write by its cache lifetime.',
  },
  {
    question: 'Price multiplier',
    answer:
      'The ratio between the gateway price and the official price for the same model, tier and token type. A zero official price has no comparable ratio.',
  },
  {
    question: 'Effective API price',
    answer:
      'The confirmed gateway unit price for the selected billing group. A published override takes precedence over a model or provider multiplier.',
  },
  {
    question: 'Pay-as-you-go billing',
    answer:
      'Add credit to the API platform and use the balance for requests. The platform records your actual charges.',
  },
]
export const pricingFaq: Faq[] = [
  {
    question: 'What does USD per million tokens buy?',
    answer:
      'Each rate covers one million tokens in its column. For 250,000 uncached input tokens, multiply the input rate for your tier by 0.25.',
  },
  {
    question: 'Can one multiplier price every request?',
    answer:
      'Use the multiplier for the same model, channel, tier and token category. A blended example also depends on its published token mix.',
  },
  {
    question: 'Which cache price belongs in my estimate?',
    answer:
      'Use the read price when a saved prefix is reused. For a write, use the rate for the cache lifetime your request selected.',
  },
  {
    question: 'How does prepayment affect the amount charged?',
    answer:
      'A top-up funds your API platform balance. The platform deducts the usage charges for your key and channel. Pay-as-you-go access requires no monthly subscription.',
  },
]
