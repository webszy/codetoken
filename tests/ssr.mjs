import { getPublishedRoutes } from '../app/lib/publication.ts'
import { locales, pathLocale } from '../shared/locales.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { DomUtils, parseDocument } from 'htmlparser2'
import { assertAlternateLinks } from '../scripts/lib/assert-alternate-links.mjs'
import { getModels, getModelPricing, modelPath } from '../app/lib/catalog.ts'
import { formatUsd } from '../app/lib/format.ts'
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

test('both homepages feature the selected coding tools and link to published guides or official sites', async () => {
  for (const [path, antigravity, prefix] of [
    ['/', 'Google Antigravity', ''],
    ['/zh', '反重力', '/zh'],
  ]) {
    const html = await documentAt(path)
    const document = parseDocument(html)
    const section = id => DomUtils.getElementById(id, document.children).children
    const cards = DomUtils.getElementsByTagName('article', section('integrations'))
    const names = ['Codex', 'Claude Code', 'DeepSeek Harness', 'Gemini', antigravity, 'Hermes Agent']
    assert.deepEqual(cards.map(card => DomUtils.textContent(DomUtils.getElementsByTagName('h3', card)[0]).trim()), names)
    const hero = DomUtils.textContent(section('hero'))
    const marquee = DomUtils.textContent(section('clients'))
    for (const name of names) {
      assert.ok(hero.includes(name), `${path} #hero is missing ${name}`)
      assert.equal(marquee.includes(name), name !== 'Gemini', `${path} #clients: ${name}`)
    }
    const targets = cards.map(card => DomUtils.getElementsByTagName('a', card)[0]?.attribs.href)
    assert.equal(targets[0], prefix + '/docs/codex-app')
    assert.equal(targets[1], prefix + '/docs/claude-code')
    assert.ok(DomUtils.getElementsByTagName('a', cards[0]).some(a => a.attribs.href === prefix + '/integrations/codex'))
    assert.equal(targets[2], prefix + '/docs/deepseek-harness')
    assert.equal(targets[5], prefix + '/docs/hermes-agent')
    for (const i of [3, 4]) {
      assert.match(targets[i], /^https:\/\//)
      assert.ok(DomUtils.textContent(cards[i]).includes(prefix ? '尚未接入' : 'Not integrated'))
    }
    assert.doesNotMatch(mainOf(html), /cherry[- ]?studio/i)
    const description = DomUtils.findOne(node => node.name === 'meta' && node.attribs.name === 'description', document.children)
    assert.doesNotMatch(description.attribs.content, /cherry[- ]?studio/i)
  }
})

test('the homepage heading highlights three words in reading order in each language', async () => {
  for (const [path, words, headingText] of [
    ['/', ['tokens', 'cost', 'CodeToken'], 'More tokens. Less cost. Your CodeToken is Here'],
    ['/zh', ['Token', '成本', 'CodeToken'], '更多 Token，更低成本。 你的 CodeToken 就在这里'],
  ]) {
    const document = parseDocument(await documentAt(path))
    const heading = DomUtils.getElementById('hero-title', document.children)
    const highlights = DomUtils.findAll(node => Object.hasOwn(node.attribs, 'data-highlight'), heading.children)
    assert.deepEqual(highlights.map(node => DomUtils.textContent(node)), words)
    assert.equal(DomUtils.textContent(DomUtils.findOne(node => node.attribs.class === 'sr-only', heading.children)), headingText)
    assert.doesNotMatch(DomUtils.textContent(heading), /\*\*/)
  }
})

test('both homepages compare Astra Standard and provisional CodeToken rates for each tier', async () => {
  for (const [path, locale, estimate, note] of [
    ['/', 'en', 'CodeToken estimate', 'Final charges appear on the API platform.'],
    ['/zh', 'zh-Hans', 'CodeToken 预估价', '实际扣费以 API 平台账单为准。'],
  ]) {
    const document = parseDocument(await documentAt(path))
    const section = DomUtils.getElementById('advantage', document.children)
    assert.match(DomUtils.textContent(DomUtils.getElementsByTagName('h2', section)[0]), /GPT-6\.3 Astra/)
    const cells = row => DomUtils.getChildren(row).filter(node => node.name === 'th' || node.name === 'td').map(node => DomUtils.textContent(node).trim())
    const header = cells(DomUtils.getElementsByTagName('tr', section)[0])
    assert.equal(header.length, 4)
    assert.ok(header[3].includes(estimate))
    assert.match(header[3], /0\.12×/)
    const expected = [
      ['Uncached input', '未缓存输入', 8, 16, 0.96, 1.92],
      ['Output', '输出', 40, 60, 4.8, 7.2],
      ['Cached input', '缓存命中', 0.4, 0.8, 0.048, 0.096],
      ['Cache write (30 min)', '缓存写入（30 分钟）', 10, 20, 1.2, 2.4],
      ['Cache write (12 hr)', '缓存写入（12 小时）', 20, 40, 2.4, 4.8],
    ]
    const groups = DomUtils.getElementsByTagName('tbody', section)
    assert.equal(groups.length, expected.length)
    for (const [i, group] of groups.entries()) {
      const [en, zh, short, long, shortEstimate, longEstimate] = expected[i]
      const [first, second] = DomUtils.getElementsByTagName('tr', group).map(cells)
      assert.equal(first[0], path === '/' ? en : zh)
      assert.match(first[1], /≤272K/)
      assert.match(second[0], />272K/)
      assert.deepEqual(first.slice(2), [formatUsd(short, locale), formatUsd(shortEstimate, locale)])
      assert.deepEqual(second.slice(1), [formatUsd(long, locale), formatUsd(longEstimate, locale)])
    }
    assert.ok(DomUtils.textContent(section).includes(note))
    assert.doesNotMatch(DomUtils.textContent(section), /Gateway pricing pending|渠道价格待确认|GPT-5\.5|85%|0\.15×/)
    assert.ok(DomUtils.getElementsByTagName('a', section).some(link => link.attribs.href.startsWith('https://developers.openai.com/api/docs/models/gpt-6.3-astra')))
  }
})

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
  for (const prefix of ['', '/zh']) {
    const directory = hrefs(mainOf(docs.get(prefix + '/models')))
    for (const model of getModels().filter(m => m.release)) {
      const path = prefix + modelPath(model)
      assert.ok(directory.includes(path), path)
      const detail = mainOf(docs.get(path))
      assert.ok(detail.includes(`datetime="${model.release.date}"`), path)
      assert.ok(detail.includes(model.release.nativeId), path)
      assert.ok(!detail.includes('codex exec --model'), path)
      assert.ok(!detail.includes('API 接入</h1>'), path)
      if (model.family === 'GPT-Live' || model.family === 'GPT-Image') {
        const rates = DomUtils.getElementById('rates', parseDocument(detail).children)
        const prices = DomUtils.getElementsByTagName('dd', rates.children).map(n => DomUtils.textContent(n))
        const media = getModelPricing(model.id)[0].media
        const expected = Object.values(media).filter(v => typeof v === 'number')
        assert.deepEqual(prices.sort(), expected.map(v => formatUsd(v, prefix ? 'zh-Hans' : 'en')).sort(), path)
      }
      assert.ok(hrefs(detail).includes(model.release.sourceUrl), path)
      assert.ok(hrefs(detail).includes(model.specUrl), path)
      assert.equal(detail.includes('id="calculator"'), !['GPT-Live', 'GPT-Image'].includes(model.family), path)
      assert.ok(!hrefs(detail).includes(site.guideUrl), path)
    }
  }
  assert.match(mainOf(docs.get('/models/gpt-5-5')), /\$45\.00/)
  assert.match(mainOf(docs.get('/models/claude-opus-4-8')), /Cache write \(1 hr\)/)
})

test('filtered requests have matching SSR rows, an unfiltered canonical and a useful empty state', async () => {
  const available = mainOf(await documentAt('/models?availability=available'))
  const listed = hrefs(available).filter(h => h.startsWith('/models/'))
  assert.deepEqual(new Set(listed), new Set(getModels().filter(m => m.listingSourceUrl).map(modelPath)))
  const models = await documentAt('/models?provider=anthropic&q=sonnet')
  assert.match(models, /rel="canonical" href="https:\/\/codetoken\.cloud\/models"/)
  assert.deepEqual(
    [...new Set(hrefs(mainOf(models)).filter((h) => h.startsWith('/models/')))],
    ['/models/claude-sonnet-5-5', '/models/claude-sonnet-5'],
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
    '/integrations/deepseek-harness', '/integrations/hermes-agent', '/integrations/gemini', '/integrations/antigravity',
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

test('integration cards link to localized Docs and keep the CLI guide separate', async () => {
  for (const prefix of ['', '/zh']) {
    const path = prefix + '/integrations'
    const directory = mainOf(await documentAt(path))
    assert.doesNotMatch(directory, /OpenAI SDK|openai-sdk|value="sdk"/i)
    const cards = DomUtils.getElementsByTagName('article', parseDocument(directory).children)
    assert.equal(cards.length, 7)
    const links = cards.map(card => DomUtils.getElementsByTagName('a', card).map(a => a.attribs.href))
    assert.deepEqual(links, [
      [prefix + '/docs/codex-app', prefix + '/integrations/codex'],
      [prefix + '/docs/claude-code'],
      [prefix + '/docs/deepseek-harness'],
      [prefix + '/docs/hermes-agent'],
      ['https://antigravity.google/'],
      [prefix + '/integrations/cherry-studio'],
      ['https://gemini.google.com/'],
    ])
    for (const i of [0, 1]) {
      const doc = parseDocument(mainOf(await documentAt(links[i][0])))
      const title = DomUtils.textContent(DomUtils.getElementsByTagName('h1', doc.children)[0])
      assert.ok(DomUtils.textContent(cards[i]).includes(title))
      assert.match(DomUtils.textContent(cards[i]), /CC Switch.*Magpie/)
    }
    const documented = mainOf(await documentAt(path + '?status=documented'))
    assert.ok(hrefs(documented).includes(prefix + '/docs/claude-code'))
    assert.ok(!hrefs(documented).includes(prefix + '/docs/codex-app'))
    for (const slug of ['deepseek-harness', 'hermes-agent']) {
      assert.ok(hrefs(documented).includes(prefix + '/docs/' + slug))
      const page = mainOf(await documentAt(prefix + '/docs/' + slug))
      assert.match(page, /id="check-the-first-request"/)
      assert.match(page, /id="restore-client"/)
      assert.ok(hrefs(page).includes(prefix + '/docs/supported-models'))
    }
    const unavailable = mainOf(await documentAt(path + '?status=unavailable'))
    const pendingCards = DomUtils.getElementsByTagName('article', parseDocument(unavailable).children)
    assert.equal(pendingCards.length, 2)
    assert.deepEqual(pendingCards.map(card => DomUtils.getElementsByTagName('a', card)[0].attribs.href),
      ['https://antigravity.google/', 'https://gemini.google.com/'])
    for (const card of pendingCards) {
      assert.ok(DomUtils.textContent(card).includes(prefix ? '尚未接入' : 'Not integrated'))
      assert.doesNotMatch(DomUtils.textContent(card), /pending verification|待核验|Hermes Agent|DeepSeek Harness/)
    }
  }
})

test('developer pages deliver their guides, code, TOC, client-specific relationships and pagination in the first HTML', async () => {
  const directory = mainOf(await documentAt('/integrations?status=supported'))
  assert.ok(hrefs(directory).includes('/docs/codex-app') && !hrefs(directory).includes('/docs/claude-code'))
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
  for (const key of ['title','trends','providers','availability','active','history','information','access','official','refresh']) assert.ok(main.includes(statusCopy[key]), key)
  for (const [prefix, label] of [['', statusCopy.inDevelopment], ['/zh', '开发中']]) {
    const page = prefix ? mainOf(await documentAt('/zh/status')) : main
    assert.doesNotMatch(page, /feed-data\.js|metric-grid|Gateway Performance|网关性能/)
    assert.equal(page.match(/data-state="development"/g)?.length, providers.length + 4)
    assert.ok(page.includes(label))
    for (const path of ['', '/providers/openai', '/models/gpt-5-4']) {
      const body = mainOf(await documentAt(prefix + path || '/'))
      assert.ok(body.includes('data-state="development"') && body.includes(label), prefix + path)
    }
  }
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
  assert.deepEqual(data.gateway.metrics, [])
  assert.equal(data.gateway.source.url, null)
})
