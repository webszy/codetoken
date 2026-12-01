import assert from 'node:assert/strict'
import test from 'node:test'
import { parseDocument } from 'htmlparser2'
import { assertAlternateLinks } from '../scripts/lib/assert-alternate-links.mjs'
import { allowIndexing, localizedPath, pathLocale } from '../shared/locales.ts'
import { publications, getAvailableLocales, getPublishedRoutes, getIndexableRoutes } from '../app/lib/publication.ts'
import { pageMetadata } from '../app/lib/seo.ts'
import { checkTranslationPair } from '../build/translations.ts'
import { calculatorSelection, readTokenCount } from '../app/lib/calculator.ts'

test('a draft translation disappears from switch targets, canonical alternates and route enumeration; noindex remains accessible', () => {
  const page = publications.find(p => p.path === '/docs/billing/pricing')
  try {
    page.locales = { zh: 'draft' }
    assert.deepEqual(getAvailableLocales(page.path), ['en'])
    assert.ok(!getPublishedRoutes('zh').includes(localizedPath(page.path, 'zh')))
    page.locales.zh = 'noindex'
    assert.ok(getPublishedRoutes('zh').includes(localizedPath(page.path, 'zh')))
    assert.ok(!getIndexableRoutes('zh').includes(localizedPath(page.path, 'zh')))
    assert.deepEqual(pageMetadata({title:'A',description:'B'},page.path).alternates.map(a=>a.hreflang),['en','x-default'])
    assert.deepEqual(pageMetadata({title:'A',description:'B'},page.path,'zh',true).alternates,[])
  } finally { delete page.locales }
})
test('SSR alternate links follow the indexability of both the requested language and the English page', t => {
  const page = publications.find(p => p.path === '/docs/authentication')
  const original = page.locales
  t.after(() => { page.locales = original })
  const head = links => parseDocument(`<html><head>${links.map(({ hreflang, href }) =>
    `<link rel="alternate" hreflang="${hreflang}" href="${href}">`,
  ).join('')}</head><body><a hreflang="en">English</a></body></html>`)
  const text = { title: 'Authentication', description: 'API keys' }
  for (const rules of [{}, { zh: 'noindex' }, { en: 'noindex' }]) {
    page.locales = rules
    for (const locale of ['en', 'zh']) {
      const path = localizedPath(page.path, locale)
      const { alternates } = pageMetadata(text, path, locale)
      assertAlternateLinks(head(alternates), path)
    }
  }
  page.locales = { zh: 'noindex' }
  const leaked = pageMetadata(text, page.path).alternates
  assert.throws(() => assertAlternateLinks(head(leaked), localizedPath(page.path, 'zh')), /Alternate links/)
  assert.throws(() => assertAlternateLinks(head([]), page.path), /Alternate links/)
})
test('indexing needs explicit opt-in and the marketing host; URLs and locale are normalized', () => {
  for(const value of [false,'false','1',undefined])assert.equal(allowIndexing(value,'codetoken.cloud'),false)
  assert.equal(allowIndexing(true,'codetoken.cloud'),true);assert.equal(allowIndexing('true','preview.codetoken.cloud'),false)
  assert.equal(pathLocale('/zhao'),'en');assert.equal(localizedPath('/zh/docs/billing/pricing/?q=x#y','en'),'/docs/billing/pricing')
})
test('missing keys, empty values and missing formatting parameters block translations',()=>{
  for (const translation of [{},{title:''},{title:'你好'},{title:'你好 {name}',extra:'x'}]) assert.throws(()=>checkTranslationPair({title:'Hi {name}'},translation))
})
test('shared calculator inputs restore precision, cache counts and the selected tier without copying private parameters',()=>{
  const s=calculatorSelection({model:'gpt-5-5',tier:'long-gpt',unit:'K',input:'1.001',cachedInput:'0.015',mode:'budget',budget:'2.45',share:'43',secret:'ignore'})
  assert.equal(readTokenCount(s.amounts.input,s.unit),1001);assert.equal(readTokenCount(s.amounts.cachedInput,s.unit),15);assert.equal(s.share,'43');assert.equal(s.budget,'2.45');assert.ok(s.rowId.includes('long'));assert.ok(!Object.hasOwn(s,'secret'))
})

test('a changed source or a translated command with different behavior blocks guide publication', async () => {
  const { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { loadGuideLibrary } = await import('../build/guide-content.ts')
  const dir = mkdtempSync(join(tmpdir(), 'codetoken-guide-test-'))
  try {
    cpSync(new URL('../content/', import.meta.url), dir, { recursive: true })
    const file = join(dir, 'zh/integrations/codex.md')
    const translated = readFileSync(file, 'utf8')
    writeFileSync(file, translated.replace('Reply with OK.', 'Different request.'))
    assert.throws(() => loadGuideLibrary(join(dir, 'zh')), /examples differ/)
    writeFileSync(file, translated)
    const source = join(dir, 'en/integrations/codex.md')
    writeFileSync(source, readFileSync(source, 'utf8') + '\nUpdated source instructions.\n')
    assert.throws(() => loadGuideLibrary(join(dir, 'zh')), /Outdated translation/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
