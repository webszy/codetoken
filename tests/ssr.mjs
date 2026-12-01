import { getPublishedRoutes } from '../app/lib/publication.ts'
import { locales, pathLocale } from '../shared/locales.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { parseDocument } from 'htmlparser2'
import { assertAlternateLinks } from '../scripts/lib/assert-alternate-links.mjs'
import { getModels, modelPath } from '../app/lib/catalog.ts'
import { site } from '../app/data/site.ts'
import { providers } from '../app/data/providers.ts'
import { isStatusSummary } from '../app/lib/status.ts'
import { statusCopy, statusSeo } from '../app/copy/status.en.ts'

const origin = process.env.CODETOKEN_TEST_ORIGIN ?? 'http://127.0.0.1:3000'
const routes = locales.flatMap(l => getPublishedRoutes(l))
const documentAt = async (path) => {
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual',
    headers: { accept: 'text/html' },
  })
  assert.equal(response.status, 200, path)
  return response.text()
}
const hrefs = (html) =>
  [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((match) => match[1].replaceAll('&amp;', '&'))
const mainOf = (html) => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''

test('every public HTTP document serves unique SSR content, canonical and schema with valid internal navigation', async () => {
  const docs = new Map(await Promise.all(routes.map(async (path) => [path, await documentAt(path)])))
  const titles = new Set()
  const descriptions = new Set()
  for (const [path, html] of docs) {
    const main = mainOf(html)
    assert.equal([...main.matchAll(/<h1\b/g)].length, 1, path)
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1])
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)[1])
    assert.ok(html.includes(`<link rel="canonical" href="${site.url}${path}">`), path)
    assert.ok(html.includes(`property="og:url" content="${site.url}${path}"`), path)
    assert.match(html, /name="twitter:card" content="summary"/)
    assert.match(html, /name="robots" content="noindex, nofollow"/)
    assert.doesNotMatch(html, /sample-(gpt|claude|codex|deepseek)/)
    assert.ok(main.includes(pathLocale(path) === 'zh' ? 'aria-label="面包屑导航"' : 'aria-label="Breadcrumb"'), path)
    assertAlternateLinks(parseDocument(html), path)
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>([^<]+)<\/script>/)[1])[
      '@graph'
    ]
    assert.equal(
      graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).item,
      `${site.url}${path}`,
    )
    for (const link of hrefs(html)) {
      const target = new URL(link, new URL(path, origin))
      if (target.origin !== origin) continue
      const other = docs.get(target.pathname)
      assert.ok(other, `${path} links to ${target.pathname}`)
      if (target.hash) assert.ok(other.includes(`id="${target.hash.slice(1)}"`), `${path} links to ${link}`)
    }
    for (const [, tag, content] of html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)) {
      if (content.includes('Get API Key')) assert.ok(tag.includes(`href="${site.platformUrl}"`), path)
    }
  }
  for (const set of [titles, descriptions]) assert.equal(set.size, routes.length)
  for (const m of getModels()) assert.ok(mainOf(docs.get(modelPath(m))).includes(`${m.name} pricing`))
  assert.match(mainOf(docs.get('/models/gpt-5-5')), /\$45\.00/)
  assert.match(mainOf(docs.get('/models/claude-opus-4-8')), /Cache write \(1 hr\)/)
})

test('filtered requests have matching SSR rows, an unfiltered canonical and a useful empty state', async () => {
  const models = await documentAt('/models?provider=anthropic&q=sonnet')
  assert.match(models, /rel="canonical" href="https:\/\/codetoken\.cloud\/models"/)
  assert.deepEqual(
    [...new Set(hrefs(mainOf(models)).filter((h) => h.startsWith('/models/')))],
    ['/models/claude-sonnet-5'],
  )
  const prices = await documentAt('/pricing?provider=openai&sort=official-output-desc')
  assert.match(prices, /rel="canonical" href="https:\/\/codetoken\.cloud\/pricing"/)
  const table = mainOf(prices).split('class="catalog-table comparison-table"')[1].split('</section>')[0]
  assert.match(table, /GPT-5.5/)
  assert.doesNotMatch(table, /Claude Opus/)
  assert.ok(table.indexOf('$45.00') < table.indexOf('$30.00'))
  assert.match(mainOf(await documentAt('/models?provider=deepseek')), /No models match these filters/)
})

test('invalid slugs, API aliases, preview fixtures and unfinished pages return HTTP 404', async () => {
  for (const path of [
    '/providers/missing',
    '/models/missing',
    '/models/gpt-5.5',
    '/models/sample-gpt',
    '/zh/models/missing',
    '/integrations/missing', '/integrations/claude-code', '/integrations/openai-sdk',
    '/docs/missing', '/docs/billing/unknown', '/docs/api-reference/anthropic', '/docs/api-reference/openai',
    '/zh/docs/unknown', '/zh/integrations/claude-code',
    '/zh/status/missing', '/en/status', '/status/missing',
  ]) {
    const response = await fetch(new URL(path, origin), {
      redirect: 'manual',
      headers: { accept: 'text/html' },
    })
    assert.equal(response.status, 404, path)
  }
})

test('previews withhold the sitemap and block crawling', async () => {
  assert.equal((await fetch(new URL('/sitemap.xml', origin))).status, 404)
  assert.match(await documentAt('/robots.txt'), /Disallow: \//)
})

test('developer pages deliver their guides, code, TOC, client-specific relationships and pagination in the first HTML', async () => {
  const directory = mainOf(await documentAt('/integrations?status=supported'))
  assert.ok(directory.includes('Codex') && !directory.includes('Claude Code'))
  assert.ok(!hrefs(directory).includes('/integrations/claude-code'))
  for (const slug of ['codex', 'cherry-studio']) {
    const doc = mainOf(await documentAt(`/integrations/${slug}`))
    assert.match(doc, /id="setup-guide"/)
    assert.match(doc, /id="prerequisites"/)
    assert.match(doc, /id="compatible-models"/)
    assert.ok(hrefs(doc).includes('/docs/authentication'))
    if (slug === 'codex') {
      assert.ok(hrefs(doc).includes('/models/gpt-5-4'))
      assert.match(doc, /class="hljs-string"/)
    } else assert.ok(!hrefs(doc).some(h => h.startsWith('/models/')))
  }
  const reference = mainOf(await documentAt('/docs/base-url'))
  for (const needle of ['aria-label="Documentation"', 'aria-label="On this page"', 'id="client-address-reference"', '<table>', 'rel="prev"', 'rel="next"', 'Cherry Studio']) assert.ok(reference.includes(needle), needle)
  assert.match(mainOf(await documentAt('/docs/authentication')), /YOUR_API_KEY/)
  assert.match(mainOf(await documentAt('/docs/billing/token-usage')), /uncached input/i)
})

test('calculator queries initialize SSR controls, results and a single query-free canonical', async () => {
  const response = await documentAt('/calculator?provider=openai&model=gpt-5-5&mode=budget&budget=20')
  assert.ok(response.includes(`<link rel="canonical" href="${site.url}/calculator">`))
  const main = mainOf(response)
  assert.match(main, /value="20"/)
  assert.match(main, /2,000,000/)
  assert.match(main, /1,600,000/)
  assert.match(main, /Itemized CodeToken prices are pending/)
  assert.match(mainOf(await documentAt('/calculator?model=claude-opus-4-8')), /Cache write \(1 hr\)/)
  assert.match(mainOf(await documentAt('/calculator?provider=deepseek')), /no published rates/i)
  assert.match(mainOf(await documentAt('/calculator?mode=published')), /\$1\.014/)
  assert.match(mainOf(await documentAt('/calculator?mode=usage&model=missing')), /\$1\.25/)
})

test('referenced Phase 4 styles, local logos and scripts are available as static assets', async () => {
  const html = await documentAt('/integrations')
  const paths = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:assets\/|_nuxt\/)[^"?#]+)"/g)].map(m => m[1]))]
  assert.ok(paths.some(p => p.endsWith('cherrystudio.svg')))
  assert.ok(paths.some(p => p.endsWith('.js')))
  await Promise.all(paths.map(async path => {
    const response = await fetch(new URL(path, origin))
    assert.equal(response.status, 200, path)
    assert.ok(!response.headers.get('content-type')?.includes('text/html'), path)
  }))
})

test('status page SSR exposes distinct layers, fixed SEO, source links and the crossing points from the catalog', async () => {
  const html = await documentAt('/status')
  assert.ok(html.includes(`<title>${statusSeo.title.replaceAll('&', '&amp;')}</title>`) || html.includes(`<title>${statusSeo.title}</title>`))
  assert.ok(html.includes(statusSeo.description))
  const main = mainOf(html)
  for (const key of ['title','performance','trends','providers','availability','active','history','information','access','official','refresh']) assert.ok(main.includes(statusCopy[key]), key)
  for (const p of providers) {
    assert.ok(main.includes(`id="${p.slug}"`))
    assert.ok(hrefs(main).includes(p.officialStatusUrl))
    assert.ok(hrefs(mainOf(await documentAt(`/providers/${p.slug}`))).includes(`/status#${p.slug}`))
  }
  assert.match(mainOf(await documentAt('/')), /Live Service Status/)
  assert.ok(hrefs(mainOf(await documentAt('/'))).includes('/status'))
  assert.ok(hrefs(mainOf(await documentAt('/models/gpt-5-4'))).includes('/status#openai'))
  assert.equal((await fetch(new URL('/zh/api/status/summary', origin))).status, 404)
})

test('anonymous same-origin summary is versioned, cacheable, bounded and ignores visitor-supplied endpoints', async () => {
  const response = await fetch(new URL('/api/status/summary?url=https://ignored.invalid/&provider=unregistered', origin))
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /application\/json/)
  assert.match(response.headers.get('cache-control'), /s-maxage=30/)
  assert.match(response.headers.get('x-robots-tag'), /noindex/)
  const text = await response.text()
  assert.ok(text.length < 180000)
  assert.doesNotMatch(text, /ignored\.invalid|incident_updates|aiRadar|PRIVATE_SENTINEL|upstream_url|stackTrace/)
  const data = JSON.parse(text)
  assert.ok(isStatusSummary(data))
  assert.deepEqual(data.providers.map(p => p.providerId), providers.map(p => p.id))
  assert.ok(data.providers.every(p => p.access.status === 'unknown'))
  assert.equal(data.gateway.status, 'unknown')
})
