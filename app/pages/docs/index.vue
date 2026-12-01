<script setup lang="ts">
import { docPath } from '~/lib/developer-directory'
const { developerPages, docCategories } = useSiteCopy()
const { docsCrumb, homeCrumb } = useNavigationCrumbs()
const { docs } = useDeveloperDirectory()
const crumbs = [homeCrumb, docsCrumb]
const groups = Object.entries(docCategories)
  .map(([id, text]) => ({ id, text, docs: docs.filter((d) => d.category === id) }))
  .filter((g) => g.docs.length)
usePageSeo(
  developerPages.docs,
  crumbs,
  docs.map((d) => ({ name: d.title, path: docPath(d) })),
)
</script>
<template>
  <DocsShell :headings="groups">
    <PageHero :crumbs="crumbs" :title="$t('docs.title')" :description="developerPages.docs.description">
      <template #actions>
        <ActionLink href="/docs/getting-started" :label="$t('docs.quickStart')" secondary />
        <ActionLink />
      </template>
    </PageHero>
    <div class="doc-index">
      <section v-for="group in groups" :id="group.id" :key="group.id">
        <h2>{{ group.text }}</h2>
        <PublishedLink v-for="doc in group.docs" :key="doc.id" :to="docPath(doc)" class="doc-entry">
          <div>
            <h3>{{ doc.title }}</h3>
            <p>{{ doc.description }}</p>
          </div>
          <span aria-hidden="true">→</span>
        </PublishedLink>
      </section>
    </div>
    <div class="resource-links">
      <PublishedLink to="/integrations">{{ $t('guides.browse') }}</PublishedLink>
      <PublishedLink to="/pricing">{{ $t('pricing.link') }}</PublishedLink>
      <PublishedLink to="/calculator">{{ $t('calculator.estimate') }}</PublishedLink>
    </div>
  </DocsShell>
</template>
