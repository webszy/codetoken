<script setup lang="ts">
import { guides } from '#build/developer-guides'
import { site } from '~/data/site'
import { docPath, docSeo } from '~/lib/developer-directory'
const { docCategories } = useSiteCopy()
const { formatDate } = useSiteFormat()
const { docsCrumb, homeCrumb } = useNavigationCrumbs()
definePageMeta({ key: (route) => route.path })
const slug = useRoute().params.slug
const { docs, locale } = useDeveloperDirectory()
const { t } = useI18n()
const doc = docs.find(d => d.slug === (Array.isArray(slug) ? slug.join('/') : String(slug)))
if (!doc) throw createError({ statusCode: 404, statusMessage: 'Document not found', fatal: true })
const key = `${locale}/docs/${doc.id}`
const { data: guide } = await useAsyncData(key, guides[key]!)
const crumbs = [homeCrumb, docsCrumb, { name: doc.title, path: docPath(doc) }]
const index = docs.indexOf(doc)
const previous = docs[index - 1]
const next = docs[index + 1]
usePageSeo(docSeo(doc, t('docs.seo', { name: doc.title })), crumbs)
</script>
<template>
  <DocsShell v-if="guide" :headings="guide.headings">
    <PageHero
      :crumbs="crumbs"
      :eyebrow="docCategories[doc.category]"
      :title="doc.title"
      :description="doc.description"
    />
    <GuideBody :content="guide" />
    <div class="doc-source">
      <span>
        {{ $t('guides.checked') }}
        <time :datetime="doc.updatedAt">{{ formatDate(doc.updatedAt) }}</time>
      </span>
      <a :href="site.guideUrl" class="ct-link">{{ $t('guides.source') }}</a>
    </div>
    <nav class="doc-pagination" :aria-label="$t('docs.pagination')">
      <PublishedLink v-if="previous" :to="docPath(previous)" rel="prev">
        <small>{{ $t('docs.previous') }}</small>
        {{ previous.title }}
      </PublishedLink>
      <PublishedLink v-if="next" :to="docPath(next)" rel="next">
        <small>{{ $t('docs.next') }}</small>
        {{ next.title }}
      </PublishedLink>
    </nav>
  </DocsShell>
</template>
