import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { loadGuideLibrary } from '../build/guide-content.ts'
import { validateTranslations, translationLeaves } from '../build/translations.ts'
import { getAvailableLocales, publications } from '../app/lib/publication.ts'
import { docs } from '../app/data/docs.ts'
import { integrations } from '../app/data/integrations.ts'
import { locales } from '../shared/locales.ts'

const root = process.cwd()
const { ui, editorial } = validateTranslations(root)
const read = path => readFileSync(path, 'utf8')
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)])
const code = files('app').filter(f => /\.(vue|ts)$/.test(f)).map(read).join('\n')
const keys = translationLeaves(JSON.parse(read('i18n/locales/en.json')))
for (const file of ['i18n/locales/en.json', 'i18n/locales/zh.json', 'app/copy/zh.json']) {
  assert.doesNotMatch(read(file), /NexAgent/i, file)
}
for (const [, key] of code.matchAll(/(?:\$?t|text|entry)\('([a-z]+\.[A-Za-z]+)'/g)) assert.ok(keys.has(key), `Unknown UI key ${key}`)
for (const key of keys.keys()) assert.ok(code.includes(`'${key}'`) || ['nav.pricing','nav.models','nav.integrations','nav.calculator','nav.status','nav.docs'].includes(key), `Unused UI key ${key}`)
for (const locale of locales) {
  const guides = loadGuideLibrary(resolve('content', locale))
  const expected = docs.filter(d => getAvailableLocales(`/docs/${d.slug}`).includes(locale)).length
  assert.equal(Object.keys(guides).filter(k => k.startsWith('docs/')).length, expected)
  for (const [id, guide] of Object.entries(guides)) {
    if (locale === 'zh') assert.match(guide.searchText, /[\u3400-\u9fff]/, id)
    assert.doesNotMatch(guide.searchText, /nexagent/i)
  }
  console.log(`${locale}: ${expected} documents, ${integrations.filter(t => t.guideId && getAvailableLocales(`/integrations/${t.slug}`).includes(locale)).length} client guides`)
}
console.log(`${ui} UI keys and ${editorial} editorial fields per language. ${publications.length} source pages. Translation coverage and source revisions verified.`)
