export interface FaqItem {
  question: string
  answer: string
  security?: boolean
}

export const faqItems: FaqItem[] = [
  {
    question: 'How is an agent different from regular automation?',
    answer: 'Regular automation follows a fixed script and breaks when something changes. Nexagent agents understand the goal, pick the right tool for each step and adjust when the situation does, so they handle the messy work scripts cannot.',
  },
  {
    question: 'Is our company data safe?',
    answer: 'Yes. Nexagent is SOC 2 compliant, encrypts everything in transit and at rest, and never uses your data to train shared models. Your data stays yours.',
    security: true,
  },
  {
    question: 'Does it work with the tools we already use?',
    answer: 'Yes. Nexagent connects to 100+ tools out of the box, including Slack, Notion, HubSpot and Salesforce, and anything with an API can be added with a custom connector.',
  },
  {
    question: 'Do we need engineers to set it up?',
    answer: 'No. You describe the job in plain language and Nexagent turns it into a playbook. Engineers can still add custom code whenever they want more control.',
  },
  {
    question: 'What if an agent gets something wrong?',
    answer: 'Every action is logged and can be undone. You add approval steps for anything sensitive, and agents hand the task to a person whenever they are less sure than the level you set.',
  },
]

export const securityPoints = [
  'Encryption everywhere',
  'Private knowledge spaces',
  'Role-based permissions',
  'GDPR and SOC 2',
]
