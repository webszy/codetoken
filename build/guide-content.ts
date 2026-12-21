import { createHash } from 'node:crypto'
import { basePath, languageTag, localizedPath, type SiteLocale } from '../shared/locales.ts'
import { getAvailableLocales } from '../app/lib/publication.ts'
import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import MarkdownIt, { type Token } from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import ini from 'highlight.js/lib/languages/ini'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import typescript from 'highlight.js/lib/languages/typescript'
import yaml from 'highlight.js/lib/languages/yaml'
import { site, clientEndpoints } from '../app/data/site.ts'
import { docs } from '../app/data/docs.ts'
import { integrations } from '../app/data/integrations.ts'
import { catalog, getModels, getProviders } from '../app/lib/catalog.ts'
import {
  getPublishedDocs,
  hasSetupGuide,
  validateDeveloperDirectory,
} from '../app/lib/developer-directory.ts'
import type { GuideContent } from '../app/types/developer.ts'

const markdown = new MarkdownIt({ html: false, linkify: false })
markdown.renderer.rules.table_open = (_tokens, _i, _options, env) =>
  `<div class="table-scroll" tabindex="0" role="region" aria-label="${env?.locale === 'zh' ? '参考表格' : 'Reference table'}"><table>\n`
markdown.renderer.rules.table_close = () => '</table></div>\n'
for (const [name, grammar] of Object.entries({
  shell: bash,
  toml: ini,
  javascript,
  json,
  python,
  typescript,
  yaml,
})) {
  hljs.registerLanguage(name, grammar)
}
const values: Record<string, string> = {
  platformUrl: site.platformUrl,
  gatewayOrigin: site.gatewayOrigin,
  codexBaseUrl: clientEndpoints.codex.baseUrl,
  claudeBaseUrl: clientEndpoints['claude-code'].baseUrl,
  harnessBaseUrl: clientEndpoints['deepseek-harness'].baseUrl,
  hermesBaseUrl: clientEndpoints['hermes-agent'].baseUrl,
  magpieLocalUrl: clientEndpoints.magpie.baseUrl,
  cherryBaseUrl: clientEndpoints['cherry-studio'].baseUrl,
  guideUrl: site.guideUrl,
  ...Object.fromEntries(catalog.filter(row => row.quote?.publishedMix).map(row => [`mixSource:${row.model.id}`, row.quote!.publishedMix!.sourceUrl])),
  ...Object.fromEntries(
    getModels()
      .filter((m) => m.apiModelId)
      .map((m) => [`model:${m.id}`, m.apiModelId!]),
  ),
}
export function compileGuide(raw: string, locale: SiteLocale = 'en'): GuideContent {
  const source = raw.replace(/\{\{([^}]+)\}\}/g, (_match, key: string) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Unknown guide value ${key}`)
    return values[key]!
  })
  const tokens = markdown.parse(source, {})
  const headings: GuideContent['headings'] = []
  const blocks: GuideContent['blocks'] = []
  let prose: Token[] = []
  function flushProse() {
    if (prose.length)
      blocks.push({ kind: 'prose', html: markdown.renderer.render(prose, markdown.options, { locale }) })
    prose = []
  }
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const heading = tokens[i + 1]!
      const explicit = heading.content.match(/ \{#([a-z0-9-]+)\}$/)
      if (explicit) {
        heading.content = heading.content.slice(0, -explicit[0].length)
        const tail = heading.children?.at(-1)
        if (tail?.type === 'text') tail.content = tail.content.replace(explicit[0], '')
      }
      const text = heading.content
      const id = explicit?.[1] ?? text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
      const level = Number(token.tag.slice(1))
      if (![2, 3].includes(level) || !id || headings.some((h) => h.id === id))
        throw new Error(`Invalid guide heading ${text}`)
      token.attrSet('id', id)
      headings.push({ id, text, level })
    }
    if (token.type === 'blockquote_open') {
      const first = tokens[i + 2]?.children?.[0]
      const tag = first?.content.match(/^\[!(NOTE|TIP|WARNING)\]/)?.[1]
      if (first && tag) {
        token.attrSet('class', `guide-callout ${tag.toLowerCase()}`)
        first.content = first.content.replace(`[!${tag}]`, locale === 'zh' ? ({ NOTE: '说明', TIP: '提示', WARNING: '注意' }[tag] ?? tag) : tag[0] + tag.slice(1).toLowerCase())
      }
    }
    for (const child of token.children ?? []) {
      const href = child.type === 'link_open' && child.attrGet('href')
      if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
        const url = new URL(href, site.url)
        const available = getAvailableLocales(url.pathname)
        if (!available.length) throw new Error(`Unknown internal guide link ${href}`)
        const target = available.includes(locale) ? locale : available[0]!
        child.attrSet('href', localizedPath(url.pathname, target) + url.search + url.hash)
        if (target !== locale) {
          const label = token.children?.[token.children.indexOf(child) + 1]
          if (label?.type === 'text') label.content += target === 'en' ? '（英文原文）' : ' (简体中文)'
          child.attrSet('hreflang', languageTag[target])
        }
      }
    }
    if (token.type !== 'fence') {
      prose.push(token)
      continue
    }
    if (token.level > 0) throw new Error('Use top-level fences for copyable guide examples')
    flushProse()
    const language = token.info.trim() || 'text'
    const text = token.content.replace(/\n$/, '')
    if (language !== 'text' && !hljs.getLanguage(language))
      throw new Error(`Unsupported code language ${language}`)
    const html =
      language === 'text' ? markdown.utils.escapeHtml(text) : hljs.highlight(text, { language }).value
    blocks.push({ kind: 'code', language, text, html })
  }
  flushProse()
  if (!headings.length || !tokens.some((t) => t.type === 'paragraph_open'))
    throw new Error('Missing guide content')
  return {
    headings,
    blocks,
    searchText: tokens
      .filter((t) => ['inline', 'fence'].includes(t.type))
      .map((t) => t.children?.map((c) => c.content).join(' ') ?? t.content)
      .join(' ')
      .toLowerCase(),
  }
}

export function loadGuideLibrary(localeDirectory: string) {
  validateDeveloperDirectory(integrations, docs, getModels(), getProviders())
  const library: Record<string, GuideContent> = {}
  const paths = [
    ...getPublishedDocs().map((d) => `docs/${d.id}`),
    ...integrations.filter(hasSetupGuide).map((t) => `integrations/${t.guideId}`),
  ]
  const locale: SiteLocale = basename(resolve(localeDirectory)) === 'zh' ? 'zh' : 'en'
  for (const path of paths) {
    const [kind, id] = path.split('/')
    const slug = kind === 'docs' ? docs.find(d => d.id === id)!.slug : integrations.find(t => t.guideId === id)!.slug
    if (!getAvailableLocales(basePath(`/${kind}/${slug}`)).includes(locale)) continue
    let raw = readFileSync(resolve(localeDirectory, `${path}.md`), 'utf8')
    let original: GuideContent | undefined
    if (locale !== 'en') {
      const source = readFileSync(resolve(localeDirectory, '../en', `${path}.md`), 'utf8')
      const digest = createHash('sha256').update(source).digest('hex')
      const stamp = `<!-- source-sha256: ${digest} -->\n`
      if (!raw.startsWith(stamp)) throw new Error(`Outdated translation: ${locale}/${path}`)
      raw = raw.slice(stamp.length)
      original = compileGuide(source)
    }
    const guide = compileGuide(raw, locale)
    if (original) {
      const contract = (g: GuideContent) => JSON.stringify([g.headings.map(h => [h.id, h.level]), g.blocks.filter(b => b.kind === 'code').map(b => [b.language, b.text])])
      if (contract(original) !== contract(guide)) throw new Error(`Translated anchors or examples differ: ${locale}/${path}`)
    }
    if (
      path.startsWith('integrations/') &&
      !['prerequisites', 'setup-guide'].every((id) => guide.headings.some((h) => h.id === id))
    )
      throw new Error(`Incomplete setup guide ${path}`)
    library[path] = guide
  }
  return library
}
