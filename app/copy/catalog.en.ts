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
      'Explore GPT and Claude releases by date, compare official API prices and context windows, and check CodeToken gateway listings.',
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
  'image-generation': 'Image generation',
  voice: 'Voice conversations',
  'audio-input': 'Audio input',
  'video-input': 'Live video input',
}

export const mediaLabels = {
  audio: 'Active audio', video: 'Audio with video', standby: 'Standby',
  textInput: 'Text input', cachedText: 'Cached text', imageInput: 'Image input',
  cachedImage: 'Cached image', imageOutput: 'Image output',
}

export const providerText: Record<ProviderId, ProviderText> = {
  openai: {
    heading: 'OpenAI API',
    description: 'Compare GPT models for coding, reasoning, image creation and live conversations.',
    overview:
      'For coding tasks, compare input length and cache usage across GPT versions. GPT-Live bills by time, while GPT-Image separates text and image tokens. Check the gateway listing before choosing a model in Codex.',
    access:
      'In CC Switch or Magpie, add CodeToken as a custom API provider for Codex. In Cherry Studio, choose an OpenAI-compatible provider.',
    seo: {
      title: 'OpenAI API Pricing & Models | CodeToken',
      description:
        'Explore GPT models listed for Codex, compare standard and long-context OpenAI prices, and find the CodeToken client configuration guide.',
    },
    faq: [
      {
        question: 'How do I select a GPT model in Codex?',
        answer:
          'Create a platform key, set up a custom CodeToken provider and choose a GPT model ID enabled for your key.',
      },
      {
        question: 'What changes when a GPT prompt crosses the context threshold?',
        answer:
          'For GPT-6 text models, the longer tier applies to the whole request. Check the threshold and billing scope on the model page.',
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
      'Compare Claude models for code review, long-running projects and high-volume tasks, including prompt cache rates.',
    overview:
      'Claude pricing distinguishes newly submitted text, generated text and reusable prompt prefixes. Cache lifetime matters when a coding session reuses a long set of instructions.',
    access:
      'Check the Claude model IDs offered to your key on the API platform before configuring Claude Code.',
    seo: {
      title: 'Claude API Pricing & Models | CodeToken',
      description:
        'Find Claude Opus and Sonnet releases in the CodeToken guide, review cache-read and cache-write pricing, and check Claude Code access.',
    },
    faq: [
      {
        question: 'Where do I choose a Claude release?',
        answer:
          'Use the model selector for your channel on the API platform. The directory also includes provider releases with unconfirmed gateway access.',
      },
      {
        question: 'How does a cache write differ from a cache read?',
        answer:
          'Anthropic lists separate prices for creating a reusable prefix and reading it later. The five-minute and one-hour write prices appear in each model’s pricing breakdown.',
      },
      {
        question: 'Where can I configure Claude Code?',
        answer:
          'Follow the Claude Code guide in Docs to configure CC Switch or Magpie. Confirm the authentication method and exact model ID for your billing group.',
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
  'openai-gpt-6-3-astra': {
    description:
      'GPT-6.3 Astra can compare a screen recording with source code, propose a change and revisit it when a test fails.',
    seo: {
      title: 'GPT-6.3 Astra API Pricing & Specs | CodeToken',
      description:
        'Compare GPT-6.3 Astra API rates for short and long requests, review cache write options and see how audio and video analysis work.',
    },
    uses: [
      'Review a recorded UI regression against a design brief.',
      'Plan a multi-file change with checkpoints for each test run.',
    ],
    faq: [
      {
        question: 'How does Astra handle video?',
        answer:
          'OpenAI’s Responses API provides a tool that samples parts of a recording. It can also accept audio directly. Check tool charges separately from the text estimate.',
      },
    ],
  },
  'openai-gpt-6-2-astra': {
    description:
      'GPT-6.2 Astra combines repository changes, document analysis and visual checks in a single reasoning workflow.',
    seo: {
      title: 'GPT-6.2 Astra API Pricing & Specs | CodeToken',
      description:
        'Check GPT-6.2 Astra context limits and Standard prices for repository changes, document analysis and repeated inputs.',
    },
    uses: [
      'Trace an unexpected result through a specification and a test suite.',
      'Compare screenshots before and after a layout change.',
    ],
    faq: [
      {
        question: 'Can I disable reasoning on this version?',
        answer:
          'OpenAI rejects the none setting on GPT-6.2 Astra. Review older client presets before reusing them.',
      },
    ],
  },
  'openai-gpt-6-2-sol': {
    description:
      'GPT-6.2 Sol handles routine coding and agent tasks that combine screenshots, text and tool results.',
    seo: {
      title: 'GPT-6.2 Sol API Pricing & Specs | CodeToken',
      description:
        'Review GPT-6.2 Sol tool support, API token prices and cache costs for everyday engineering workflows.',
    },
    uses: [
      'Turn a bug report and screenshot into a regression test.',
      'Summarize the results of several build jobs.',
    ],
    faq: [
      {
        question: 'Which API handles tool calls?',
        answer:
          'OpenAI documents tool calling through the Responses API. Check client protocol support before moving a workflow from Chat Completions.',
      },
    ],
  },
  'openai-gpt-6-1-terra': {
    description:
      'GPT-6.1 Terra interprets visual details in screenshots, product photos and drawings and can turn them into written instructions.',
    seo: {
      title: 'GPT-6.1 Terra API Pricing & Specs | CodeToken',
      description:
        'Compare GPT-6.1 Terra API pricing and input limits for visual inspection, screen interpretation and writing.',
    },
    uses: [
      'Match product photos to catalog descriptions.',
      'Write a support article from a sequence of screenshots.',
    ],
    faq: [
      {
        question: 'Can Terra return an edited image?',
        answer:
          'The native model accepts images and produces text. For an edited asset, choose an image editing model.',
      },
    ],
  },
  'openai-gpt-6-1-sol': {
    description:
      'GPT-6.1 Sol reasons across code, desktop screenshots and project documentation for multi-step development tasks.',
    seo: {
      title: 'GPT-6.1 Sol API Pricing & Specs | CodeToken',
      description:
        'Find GPT-6.1 Sol API limits, cache prices and examples for planning upgrades and reviewing changes.',
    },
    uses: [
      'Identify dependencies before a library upgrade.',
      'Review a patch against a screenshot of the expected result.',
    ],
    faq: [
      {
        question: 'Does the API use the same context limit as the app?',
        answer:
          'The figures here apply to OpenAI’s API. Codex and ChatGPT can set different defaults for subscription use.',
      },
    ],
  },
  'openai-gpt-6-sol': {
    description:
      'GPT-6 Sol is the original Sol release for coding and multi-step agent tasks. Its cache read price differs from later Sol versions.',
    seo: {
      title: 'GPT-6 Sol API Pricing & Specs | CodeToken',
      description:
        'Look up original GPT-6 Sol pricing and context limits before migrating an existing coding assistant to a later Sol release.',
    },
    uses: [
      'Maintain an existing Sol-based build assistant.',
      'Compare the cost of repeated project instructions before upgrading.',
    ],
    faq: [
      {
        question: 'Which price matters for repeated prompts?',
        answer:
          'Use the cached input line for tokens actually read from cache. Compare it with the corresponding line for the newer Sol version.',
      },
    ],
  },
  'openai-gpt-6-luna': {
    description:
      'GPT-6 Luna is designed for many small, well-defined decisions, such as tagging records or extracting fields.',
    seo: {
      title: 'GPT-6 Luna API Pricing & Specs | CodeToken',
      description:
        'Estimate GPT-6 Luna Standard token costs for large numbers of classification, routing and extraction requests.',
    },
    uses: [
      'Route support tickets to the right queue.',
      'Extract version numbers and affected platforms from bug reports.',
    ],
    faq: [
      {
        question: 'How should I estimate a batch of short tasks?',
        answer:
          'Choose the tier by the size of each request. Add token counts for requests in the same tier. Separate batch discounts are outside this Standard estimate.',
      },
    ],
  },
  'openai-gpt-6-cyber': {
    description:
      'GPT-6 Cyber is a specialized security model for organizations approved by OpenAI through Daybreak Red.',
    seo: {
      title: 'GPT-6 Cyber API Pricing & Specs | CodeToken',
      description:
        'Review GPT-6 Cyber organization access requirements, official Standard pricing and context tiers for approved teams.',
    },
    uses: [
      'Organize defensive review findings into a remediation plan.',
      'Summarize the evidence attached to a completed fix.',
    ],
    faq: [
      {
        question: 'Who can access GPT-6 Cyber?',
        answer:
          'OpenAI requires organization approval. Confirm eligibility with your account team before budgeting for use.',
      },
    ],
  },
  'openai-gpt-6-rosalind': {
    description:
      'GPT-6 Rosalind is a life sciences research model offered to approved organizations through OpenAI’s trusted access program.',
    seo: {
      title: 'GPT-6 Rosalind API Pricing & Specs | CodeToken',
      description:
        'Check GPT-6 Rosalind research access restrictions, promotional token pricing and cache rates for institutional planning.',
    },
    uses: [
      'Organize references for a literature review.',
      'Compare published summaries and flag disagreements for expert review.',
    ],
    faq: [
      {
        question: 'How long do the published rates apply?',
        answer:
          'OpenAI identifies the listed Rosalind rates as promotional through at least December 31, 2026. Recheck the official pricing page when planning later use.',
      },
    ],
  },
  'openai-gpt-live-1-2': {
    description:
      'GPT-Live-1.2 lets a voice assistant respond to what a caller shows on camera during an ongoing conversation.',
    seo: {
      title: 'GPT-Live-1.2 API Pricing & Specs | CodeToken',
      description:
        'Understand GPT-Live-1.2 session billing for audio, live camera sharing and standby, including when video charges apply.',
    },
    uses: [
      'Guide a customer through controls visible on a device.',
      'Describe a document held up to the camera.',
    ],
    faq: [
      {
        question: 'Should I add the audio rate to the video rate?',
        answer:
          'The video rate already includes audio. Count camera-on time at the combined rate and use the audio rate for the remaining active time.',
      },
    ],
  },
  'openai-gpt-live-1-1': {
    description:
      'GPT-Live-1.1 supports multilingual voice conversations in which the caller can speak while the assistant is talking.',
    seo: {
      title: 'GPT-Live-1.1 API Pricing & Specs | CodeToken',
      description:
        'Compare active and standby pricing for GPT-Live-1.1 and plan multilingual voice sessions with backend delegation.',
    },
    uses: [
      'Build a multilingual appointment assistant.',
      'Handle interruptions when a caller corrects a detail.',
    ],
    faq: [
      {
        question: 'What is included in the voice rate?',
        answer:
          'The rate covers voice session time. Account for delegated model work and external tool usage separately.',
      },
    ],
  },
  'openai-gpt-image-2-6-sunburst': {
    description:
      'GPT-Image-2.6 Sunburst focuses on detailed compositions and precise edits to existing images.',
    seo: {
      title: 'GPT-Image-2.6 Sunburst API Pricing & Specs | CodeToken',
      description:
        'Check GPT-Image-2.6 Sunburst prices for reference images, written prompts and generated artwork in detailed editing tasks.',
    },
    uses: [
      'Prepare a detailed product illustration.',
      'Refine an area marked on a reference image.',
    ],
    faq: [
      {
        question: 'How are reference images billed?',
        answer:
          'Reference images count as image input. Generated artwork counts as image output. The written instructions have their own text input rate.',
      },
    ],
  },
  'openai-gpt-image-2-6-flare': {
    description:
      'GPT-Image-2.6 Flare is intended for quick visual iterations when exploring several directions for the same design.',
    seo: {
      title: 'GPT-Image-2.6 Flare API Pricing & Specs | CodeToken',
      description:
        'Review GPT-Image-2.6 Flare token rates for rapid design iterations, including image edits and cached inputs.',
    },
    uses: [
      'Explore alternative poster layouts.',
      'Generate several color treatments for a product mockup.',
    ],
    faq: [
      {
        question: 'Is the output rate a fixed price per image?',
        answer:
          'OpenAI quotes a rate per million image tokens. Use actual output token counts to compare the cost of variations.',
      },
    ],
  },
  'anthropic-opus-5-5': {
    description:
      'Claude Opus 5.5 can carry a coding task through several rounds of implementation, test feedback and revision.',
    seo: {
      title: 'Claude Opus 5.5 API Pricing & Specs | CodeToken',
      description:
        'Review Claude Opus 5.5 API costs for extended coding work, including context limits, adaptive thinking and prompt caching.',
    },
    uses: [
      'Plan a migration across dependent packages.',
      'Investigate an intermittent test failure using logs from several runs.',
    ],
    faq: [
      {
        question: 'Can I disable thinking in Opus 5.5?',
        answer:
          'Adaptive thinking stays on. The model varies how much it reasons with the task.',
      },
    ],
  },
  'anthropic-sonnet-5-5': {
    description:
      'Claude Sonnet 5.5 balances response speed and reasoning for daily development, from reviewing a patch to checking a UI against a screenshot.',
    seo: {
      title: 'Claude Sonnet 5.5 API Pricing & Specs | CodeToken',
      description:
        'Check Claude Sonnet 5.5 API rates, tool selection limits and examples for everyday code reviews and UI debugging.',
    },
    uses: [
      'Review a pull request for missing tests.',
      'Turn a screenshot and bug report into a reproduction plan.',
    ],
    faq: [
      {
        question: 'Can I force Sonnet 5.5 to call a tool?',
        answer:
          'Forced tool choices with type any or tool are unsupported. Allow automatic selection and handle a response without a tool call.',
      },
    ],
  },
  'anthropic-haiku-5-5': {
    description:
      'Claude Haiku 5.5 suits high-volume work that needs quick responses, such as extracting fields and routing incoming messages.',
    seo: {
      title: 'Claude Haiku 5.5 API Pricing & Specs | CodeToken',
      description:
        'Compare Claude Haiku 5.5 rates on either side of the 100K input threshold and estimate batch extraction costs.',
    },
    uses: [
      'Classify incoming tickets by department.',
      'Extract order references from a batch of emails.',
    ],
    faq: [
      {
        question: 'Which price applies at exactly 100,000 input tokens?',
        answer:
          'The lower tier includes 100,000 input tokens. Choose the long tier when the prompt exceeds that threshold.',
      },
    ],
  },
  'anthropic-fable-5-2': {
    description:
      'Claude Fable 5.2 is designed for sustained reasoning on projects that require comparing many sources and revising a plan as evidence changes.',
    seo: {
      title: 'Claude Fable 5.2 API Pricing & Specs | CodeToken',
      description:
        'Explore Claude Fable 5.2 API pricing, context capacity and cache costs for long research and planning tasks.',
    },
    uses: [
      'Reconcile conflicting requirements across design documents.',
      'Track assumptions through a multi-stage research project.',
    ],
    faq: [
      {
        question: 'How does Fable 5.2 handle reasoning across a project?',
        answer:
          'Adaptive thinking is always active. Break a project into reviewable milestones and check the evidence at each stage.',
      },
    ],
  },
  'anthropic-mythos-5-2': {
    description:
      'Claude Mythos 5.2 is available to organizations verified by Anthropic for work that requires detailed analysis across large document sets.',
    seo: {
      title: 'Claude Mythos 5.2 API Pricing & Specs | CodeToken',
      description:
        'Review Claude Mythos 5.2 organization requirements, API rates and context limits before planning a document review.',
    },
    uses: [
      'Compare implementation plans across teams.',
      'Check a proposed architecture against documented constraints.',
    ],
    faq: [
      {
        question: 'Who can access Mythos 5.2?',
        answer:
          'Anthropic limits access to verified organizations. Confirm eligibility with Anthropic before planning a rollout.',
      },
    ],
  },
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
