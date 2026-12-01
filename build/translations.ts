import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import en from '../app/copy/en.ts'
import { publications } from '../app/lib/publication.ts'
import { getModels, getProviders, modelPath, providerPath } from '../app/lib/catalog.ts'
import { docs } from '../app/data/docs.ts'
import { integrations } from '../app/data/integrations.ts'
import { docPath, integrationPath } from '../app/lib/developer-directory.ts'

export function translationLeaves(tree: unknown, prefix = ''): Map<string, string> {
  if (typeof tree === 'string') return new Map([[prefix, tree]])
  if (!tree || typeof tree !== 'object') throw new Error(`Invalid translation at ${prefix}`)
  return new Map(Object.entries(tree).flatMap(([k, value]) => [...translationLeaves(value, prefix ? `${prefix}.${k}` : k)]))
}
const read = (root: string, path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const parameters = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter((v, i, all) => all.indexOf(v) === i).sort().join(',')
export function checkTranslationPair(source: unknown, translation: unknown, optional: string[] = []) {
  const original = translationLeaves(source)
  const translated = translationLeaves(translation)
  for (const [key, text] of original) {
    if (!text.trim()) throw new Error(`Empty source message: ${key}`)
    if (optional.some(prefix => key.startsWith(prefix))) continue
    const target = translated.get(key)
    if (target === undefined || !target.trim() || parameters(target) !== parameters(text))
      throw new Error(`Missing or invalid translation: ${key}`)
  }
  for (const key of translated.keys()) if (!original.has(key)) throw new Error(`Unexpected translation key: ${key}`)
  return original.size
}
export function validateTranslations(root: string) {
  const zh = read(root, 'app/copy/zh.json')
  const unavailable = new Set(publications.filter(p => p.locales?.zh === 'draft').map(p => p.path))
  const mappings = [
    ...getModels().map(m => [modelPath(m), `modelText.${m.id}.`] as const),
    ...getProviders().map(p => [providerPath(p), `providerText.${p.id}.`] as const),
    ...docs.map(d => [docPath(d), `articles.${d.id}.`] as const),
    ...integrations.map(t => [integrationPath(t), `clients.${t.id}.`] as const),
  ]
  for (const model of getModels()) {
    const copy = en.modelText[model.id]
    if (!copy?.description || !copy.seo?.title || !copy.seo.description || !copy.uses?.length || !copy.faq?.length)
      throw new Error(`Missing published model content: ${model.id}`)
  }
  const optional = mappings.filter(([path]) => unavailable.has(path)).map(([, prefix]) => prefix)
  const editorial = checkTranslationPair(en, zh, optional)
  const ui = checkTranslationPair(read(root, 'i18n/locales/en.json'), read(root, 'i18n/locales/zh.json'))
  return { ui, editorial }
}
