import { home, labels, scopeCopy, tokenLabels } from './home.ts'
import { availabilityText, billingTerms, capabilityText, mediaLabels, modelText, pages, pricingFaq, providerText } from './catalog.en.ts'
import { calc } from './calculator.en.ts'
import { developerPages, docCategories, toolCategories, toolStatuses } from './developer.en.ts'
import * as status from './status.en.ts'
import { sortLabels } from '../lib/catalog-filters.ts'
import { faqItems } from '../data/faq.ts'
import { docs } from '../data/docs.ts'
import { integrations } from '../data/integrations.ts'
import { site } from '../data/site.ts'

const editorial = {
  home, labels, scopeCopy, tokenLabels, availabilityText, billingTerms, capabilityText, mediaLabels, modelText, pages,
  pricingFaq, providerText, calc, developerPages, docCategories, toolCategories, toolStatuses, sortLabels,
  faqItems, ...status,
  homeSeo: { title: site.title, description: site.description },
  articles: Object.fromEntries(docs.map(d => [d.id, { title: d.title, description: d.description }])),
  clients: Object.fromEntries(integrations.map(t => [t.id, { name: t.name, description: t.description, compatibility: t.compatibility }])),
}
type TextShape<T> = T extends string ? string : T extends readonly (infer U)[] ? TextShape<U>[] : { -readonly [K in keyof T]: TextShape<T[K]> }
export type Editorial = TextShape<typeof editorial>
export default editorial
