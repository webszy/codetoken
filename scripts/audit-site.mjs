import assert from 'node:assert/strict'
import http from 'node:http'
import https from 'node:https'
import { parseDocument, DomUtils as dom } from 'htmlparser2'
import { capabilityText } from '../app/copy/catalog.en.ts'
import zhEditorial from '../app/copy/zh.json' with { type: 'json' }
import enMessages from '../i18n/locales/en.json' with { type: 'json' }
import zhMessages from '../i18n/locales/zh.json' with { type: 'json' }
import { docs } from '../app/data/docs.ts'
import { site } from '../app/data/site.ts'
import { gatewayAvailability, getModels, modelPath, getProviders, providerPath } from '../app/lib/catalog.ts'
import { getPublishedRoutes, getAvailableLocales, getLocalizedPageUrl, getSitemapEntries } from '../app/lib/publication.ts'
import { languageTag, locales, localizedPath, ogLocale, pathLocale } from '../shared/locales.ts'

const origin = process.env.CODETOKEN_TEST_ORIGIN ?? 'http://127.0.0.1:3000'
const transport = new URL(origin).protocol === 'https:' ? https : http
const agent = new transport.Agent({ keepAlive: true, maxSockets: 8 })
const production = process.env.CODETOKEN_AUDIT_MODE === 'indexable'
const task = process.argv[2] ?? 'all'
assert.ok(['all', 'routes', 'seo', 'business'].includes(task))
function read(path, host = production ? 'codetoken.cloud' : undefined) {
  const url = new URL(path, origin)
  return new Promise((yes, no) => {
    const req = transport.get(url, { agent, headers: { Accept: 'text/html', 'Accept-Language': 'zh-CN', Cookie: 'i18n_redirected=zh', ...(host ? { Host: host } : {}) } }, res => {
      let body = ''
      res.setEncoding('utf8').on('data', chunk => { body += chunk }).on('end', () => yes({ status: res.statusCode, headers: res.headers, body }))
    })
    req.setTimeout(25000, () => req.destroy(new Error(`Timed out reading ${path}`))).on('error', no)
  })
}
const elements = (node, tag, attrs = {}) => dom.findAll(el => el.name === tag && Object.entries(attrs).every(([k, v]) => el.attribs[k] === v), node.children ?? [])
const unique = (list, message) => { assert.equal(list.length, 1, message); return list[0] }
const text = n => dom.textContent(n).trim()
const routeList = locales.flatMap(l => getPublishedRoutes(l))
const pages = new Map(await Promise.all(routeList.map(async path => {
  const r = await read(path)
  assert.equal(r.status, 200, path)
  return [path, parseDocument(r.body)]
})))
const links = doc => elements(doc, 'a').filter(a => a.attribs.href)
const pick = (doc, tag, key) => elements(doc, tag).find(n => n.attribs.class?.split(' ').includes(key))
const head = doc => unique(elements(doc,'head'), 'head')
const main = doc => unique(elements(doc,'main'), 'main')
const allowed = (path, loc = pathLocale(path)) => getAvailableLocales(path, true).includes(loc)
const sitemap = async () => {
  const xml = await read('/sitemap.xml')
  if (!production) { assert.equal(xml.status, 404); return }
  assert.equal(xml.status, 200)
  const entries = elements(parseDocument(xml.body, { xmlMode: true }), 'loc').map(text).sort()
  assert.deepEqual(entries, getSitemapEntries().sort())
  for (const url of entries) assert.ok(pages.has(new URL(url).pathname), url)
}
if (task === 'all' || task === 'routes') {
  let count = 0
  for (const [path, doc] of pages) {
    const loc = pathLocale(path)
    for (const a of links(doc)) {
      const target = new URL(a.attribs.href, origin + path)
      if (target.origin !== new URL(origin).origin) continue
      count++
      const dest = pages.get(target.pathname)
      assert.ok(dest, `${path} → ${target.pathname}`)
      if (target.hash) assert.ok(dom.findOne(el => el.attribs.id === decodeURIComponent(target.hash.slice(1)), dest.children), `${path} → ${target.pathname}${target.hash}`)
      if (loc !== pathLocale(target.pathname)) assert.equal(a.attribs.hreflang, languageTag[pathLocale(target.pathname)], `${path} → ${a.attribs.href} crosses languages`)
    }
    const switcher = unique(elements(doc, 'ul', { id: 'language-options' }), path)
    assert.deepEqual(links(switcher).map(a => a.attribs.href.split(/[?#]/)[0]), getAvailableLocales(path).map(l => localizedPath(path, l)), path)
  }
  for (const path of ['/models/bogus', '/models/gpt-5.5', '/docs/billing/unknown', '/integrations/claude-code', '/providers/missing', '/docs/api-reference/anthropic', '/integrations/openai-sdk']) for (const l of locales) {
    const r = await read(localizedPath(path, l)); assert.equal(r.status, 404, path)
    assert.match(r.body, new RegExp(`lang="${languageTag[l]}"`)); assert.ok(!r.body.includes('rel="canonical"'), path)
  }
  for (const path of ['/en', '/en/pricing', '/zh/api/status/summary', '/unused-old-page']) assert.equal((await read(path)).status, 404, path)
  for (const path of ['/radar', '/radar/', '/zh/radar']) assert.equal((await read(path)).status, 410, path)
  for (const [from, to] of [
    ['/index.html', '/'],
    ['/logo.svg', '/favicon.svg'],
    ['/zh/pricing/?provider=openai', '/zh/pricing?provider=openai'],
  ]) {
    const redirect = await read(from)
    assert.ok([301, 308].includes(redirect.status), `${from}: ${redirect.status}`)
    const target = new URL(redirect.headers.location, origin)
    assert.equal(target.pathname + target.search, to, from)
    const destination = await read(to)
    assert.equal(destination.status, 200, to)
    if (to === '/favicon.svg') assert.match(destination.headers['content-type'], /image\/svg\+xml/)
  }
  await sitemap()
  console.log(`Route audit passed: ${pages.size} SSR pages, ${count} internal links, language pairs, fragment targets, redirects and retired routes.`)
}
if (task === 'all' || task === 'seo') {
  const titles = new Set(), descriptions = new Set()
  for (const [path, doc] of pages) {
    const loc = pathLocale(path), h = head(doc), canonical = site.url + path
    const meta = (name, att = 'name') => unique(elements(h,'meta', { [att]: name }), `${path}: ${name}`).attribs.content
    const title = text(unique(elements(h, 'title'), path)), description = meta('description')
    assert.ok(title && description && !titles.has(title) && !descriptions.has(description), path); titles.add(title); descriptions.add(description)
    assert.doesNotMatch([title, description, text(main(doc))].join('\n'), /NexAgent/i, path)
    unique(elements(main(doc), 'h1'), `${path} H1`)
    assert.equal(unique(elements(doc, 'html'), path).attribs.lang, languageTag[loc])
    assert.equal(unique(elements(h,'link',{rel:'canonical'}),path).attribs.href, canonical)
    const languages = allowed(path) ? getAvailableLocales(path,true) : []
    const alts = elements(h,'link',{rel:'alternate'}).map(x => [x.attribs.hreflang,x.attribs.href]).sort()
    const pairs = languages.map(l => [languageTag[l], getLocalizedPageUrl(path,l)])
    if (languages.includes('en')) pairs.push(['x-default',getLocalizedPageUrl(path,'en')]); assert.deepEqual(alts,pairs.sort(),path)
    assert.equal(meta('robots'),production && allowed(path) ? 'index, follow':'noindex, nofollow',path)
    for (const [name,v] of Object.entries({title,description,url:canonical,site_name:site.name,locale:ogLocale[loc]})) assert.equal(meta(`og:${name}`,'property'),v,path)
    assert.equal(meta('og:type','property'),'website'); assert.match(meta('twitter:card'),/^summary/)
    assert.equal(meta('og:image','property'),site.url + '/og-image.png')
    assert.deepEqual(elements(h,'meta',{property:'og:locale:alternate'}).map(el=>el.attribs.content),languages.filter(l=>l!==loc).map(l=>ogLocale[l]))
    const schema = JSON.parse(text(unique(elements(h,'script',{type:'application/ld+json'}),path)))['@graph']
    const root = schema.find(n=>['WebPage','TechArticle','CollectionPage'].includes(n['@type']))
    assert.equal(root.url,canonical);assert.equal(root.inLanguage,languageTag[loc]);assert.equal(schema.find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).item,canonical)
    const organization = unique(schema.filter(node => node['@type'] === 'Organization'), `${path} Organization`)
    const website = unique(schema.filter(node => node['@type'] === 'WebSite'), `${path} WebSite`)
    assert.equal(organization.name, site.name)
    assert.equal(organization.url, site.url)
    assert.equal(website.url, getLocalizedPageUrl('/', loc))
    assert.equal(website.inLanguage, languageTag[loc])
    assert.equal(website.publisher['@id'], organization['@id'])
    assert.equal(root.isPartOf['@id'], website['@id'])
    assert.doesNotMatch(JSON.stringify(schema),/NexAgent|AggregateRating/)
  }
  for(const l of locales) for(const path of ['/pricing','/calculator','/models','/integrations']){
    const base=localizedPath(path,l);const d=parseDocument((await read(base+'?provider=openai&mode=budget&budget=20&utm_source=sample')).body)
    assert.equal(unique(elements(head(d),'link',{rel:'canonical'}),base).attribs.href,site.url+base)
  }
  const ogImage = await read('/og-image.png')
  assert.equal(ogImage.status, 200)
  assert.match(ogImage.headers['content-type'], /image\/png/)
  const robots = await read('/robots.txt');assert.equal(robots.status,200);assert.match(robots.body, production ? /Sitemap: https:\/\/codetoken\.cloud\/sitemap.xml/ : /^User-agent: \*\nDisallow: \/\s*$/)
  await sitemap()
  for (const host of ['preview.example','codetoken.cloud.invalid']) {
    assert.equal((await read('/sitemap.xml',host)).status,404);assert.match((await read('/robots.txt',host)).body,/Disallow: \/\s*$/)
    assert.match((await read('/zh/pricing',host)).body,/name="robots" content="noindex, nofollow"/)
  }
  console.log(`SEO audit passed: ${titles.size} distinct titles and descriptions, canonical URLs, reciprocal hreflang, structured data, OG and ${production ? 'indexable' : 'preview'} indexing controls.`)
}
if (task === 'all' || task === 'business') {
  const nums = str => str.replaceAll(',','').match(/(?:\d+(?:\.\d+)?|—)/g) ?? []
  const rates = doc => elements(main(doc),'tbody').flatMap(b=>elements(b,'tr').map(tr=>dom.getChildren(tr).filter(el=>el.name==='td'&&!el.attribs.colspan).map(el=>nums(text(el)))).filter(row=>row.length))
  const code = doc=>elements(main(doc),'pre').map(text)
  for(const path of ['/pricing',...getModels().map(modelPath),...getProviders().map(providerPath),...docs.map(d=>`/docs/${d.slug}`),'/integrations/codex','/integrations/cherry-studio']) {
    const en=pages.get(path), zh=pages.get(localizedPath(path,'zh')); if(!en||!zh)continue
    assert.deepEqual(rates(en),rates(zh),`${path}: prices, multipliers and savings`);assert.deepEqual(code(en),code(zh),`${path}: endpoint or code`)
  }
  const messages = { en: enMessages.catalog, zh: zhMessages.catalog }
  const capabilities = { en: capabilityText, zh: zhEditorial.capabilityText }
  for (const model of getModels()) {
    const provider = getProviders().find(p => p.id === model.providerId)
    for (const locale of getAvailableLocales(modelPath(model))) {
      const path = localizedPath(modelPath(model), locale)
      const node = main(pages.get(path))
      assert.equal(pick(node, 'span', 'availability').attribs['data-status'], gatewayAvailability(model, provider), path)
      const facts = new Map(elements(node, 'dt').map(term => [text(term), text(elements(term.parent, 'dd')[0])]))
      for (const [field, label] of [['contextWindow', 'context'], ['maxOutputTokens', 'maxOutput']]) {
        if (model[field]) assert.ok(facts.get(messages[locale][label])?.replaceAll(',', '').includes(String(model[field])), `${path} ${field}`)
      }
      for (const [field, label] of [['nativeCapabilities', 'nativeFeatures'], ['capabilities', 'gatewayFeatures']]) {
        const expected = model[field]?.map(id => capabilities[locale][id]).join(' · ') || undefined
        assert.equal(facts.get(messages[locale][label]), expected, `${path} ${field}`)
      }
    }
  }
  for(const query of ['?mode=usage&input=2000000&output=300000&cachedInput=1400','?mode=budget&budget=20&share=63','?mode=published&volume=3000000','?model=claude-opus-4-8&mode=budget&budget=3.23','?model=gpt-5-4&unit=M&input=.07&output=.003']) {
    const results=await Promise.all(locales.map(async l=>{const d=parseDocument((await read(localizedPath('/calculator',l)+query)).body);return elements(pick(d,'dl','calc-totals'),'dd').map(n=>nums(text(n)))}));assert.deepEqual(...results)
  }
  for (const [path,d] of pages) {
    const ctas=links(d).filter(a=>/Get API Key|获取 API Key/.test(text(a)));assert.ok(ctas.length,path);for(const a of ctas)assert.equal(a.attribs.href,site.platformUrl,path)
  }
  for (const l of locales){const d=pages.get(localizedPath('/status',l));for(const p of getProviders())assert.ok(links(main(d)).some(a=>a.attribs.href===p.officialStatusUrl))}
  assert.equal((await read('/api/status/summary')).status,200);assert.equal((await read('/zh/api/status/summary')).status,404)
  console.log('Business data audit passed: bilingual price rows, quotas, executable examples, five calculator scenarios, status sources and API key destinations.')
}
