import { resolve } from 'node:path'
import { addTemplate, defineNuxtModule } from 'nuxt/kit'
import { loadGuideLibrary } from '../build/guide-content.ts'
import { locales } from '../shared/locales.ts'

export default defineNuxtModule({
  setup(_, nuxt) {
    const root = resolve(nuxt.options.rootDir, 'content')
    nuxt.options.watch.push(root)
    const loaders: string[] = []
    for (const locale of locales) {
      const dir = resolve(root, locale)
      const library = loadGuideLibrary(dir)
      for (const [id, guide] of Object.entries(library)) {
        const name = `guides/${locale}/${id}`
        addTemplate({ filename: `${name}.ts`, write: true, getContents: () => `import type { GuideContent } from '~/types/developer'\nconst guide: Pick<GuideContent, 'blocks' | 'headings'> = ${JSON.stringify({ headings: guide.headings, blocks: guide.blocks })}\nexport default guide` })
        loaders.push(`'${locale}/${id}': () => import('./${name}').then(m => m.default)`)
      }
      const index = Object.fromEntries(Object.entries(library).filter(([id]) => id.startsWith('docs/')).map(([id, guide]) => [id.slice(5), guide.searchText]))
      addTemplate({ filename: `guides/${locale}/search.ts`, write: true, getContents: () => `export default ${JSON.stringify(index)}` })
    }
    addTemplate({ filename: 'developer-guides.ts', write: true, getContents: () => `import type { GuideContent } from '~/types/developer'
export const guides: Record<string, () => Promise<Pick<GuideContent, 'blocks' | 'headings'>>> = {${loaders.join(',\n')}}
export const searches = {${locales.map(l => `${l}: () => import('./guides/${l}/search').then(m => m.default)`).join(',')}}` })
  },
})
