import assert from 'node:assert/strict'
import { DomUtils } from 'htmlparser2'
import { getAvailableLocales, getLocalizedPageUrl } from '../../app/lib/publication.ts'
import { languageTag, pathLocale } from '../../shared/locales.ts'

export function assertAlternateLinks(document, path) {
  const head = DomUtils.findOne(node => node.name === 'head', document.children)
  assert.ok(head, `Missing head for ${path}`)
  const links = DomUtils.findAll(node => node.name === 'link' && node.attribs.rel === 'alternate', head.children)
  const actual = links.map(link => [link.attribs.hreflang, link.attribs.href])
  const indexable = getAvailableLocales(path, true)
  const expected = []
  if (indexable.includes(pathLocale(path))) {
    for (const locale of indexable) expected.push([languageTag[locale], getLocalizedPageUrl(path, locale)])
    if (indexable.includes('en')) expected.push(['x-default', getLocalizedPageUrl(path, 'en')])
  }
  assert.deepEqual(actual.sort(), expected.sort(), `Alternate links for ${path}`)
}
