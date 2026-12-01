<script setup lang="ts">
import { guides } from '#build/developer-guides'
import { catalog, getModels, getProviders, providerPath } from '~/lib/catalog'
import {
  docPath,
  getIntegrationBySlug,
  integrationPath,
  integrationSeo,
} from '~/lib/developer-directory'
const { toolStatuses } = useSiteCopy()
const { formatDate } = useSiteFormat()
const { homeCrumb, integrationsCrumb } = useNavigationCrumbs()
definePageMeta({ key: (route) => route.path })
const record = getIntegrationBySlug(String(useRoute().params.slug))
if (!record) throw createError({ statusCode: 404, statusMessage: 'Integration guide not found', fatal: true })
const { localizeTool, docs: articles, locale } = useDeveloperDirectory()
const { t } = useI18n()
const tool = localizeTool(record)
const key = `${locale}/integrations/${tool.guideId}`
const { data: guide } = await useAsyncData(key, guides[key]!)
const models = getModels().filter((m) => tool.supportedModelIds.includes(m.id))
const providers = getProviders().filter((p) => tool.supportedProviderIds.includes(p.id))
const rows = catalog.filter((r) => tool.supportedModelIds.includes(r.model.id))
const docs = articles.filter((d) => tool.relatedDocIds.includes(d.id))
const crumbs = [homeCrumb, integrationsCrumb, { name: tool.name, path: integrationPath(tool) }]
usePageSeo(integrationSeo(tool, t('guides.seo', { name: tool.name })), crumbs)
</script>
<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero :crumbs="crumbs" :title="$t('guides.heading', { name: tool.name })" :description="tool.description">
        <template #label>
          <span class="provider-mark">
            <img :src="tool.logo" alt="" class="ct-brand" width="28" height="28" >
          </span>
          <span class="availability" :data-status="tool.status">{{ toolStatuses[tool.status] }}</span>
        </template>
        <template #actions>
          <ActionLink />
          <ActionLink href="#setup-guide" :label="$t('guides.jump')" secondary />
        </template>
        <template #aside>
          <div class="fact-panel">
            <p class="ct-kicker">{{ $t('guides.config') }}</p>
            <strong>{{ tool.compatibility }}</strong>
            <dl class="card-facts">
              <div>
                <dt>{{ $t('catalog.provider') }}</dt>
                <dd>
                  <PublishedLink v-for="p in providers" :key="p.id" :to="providerPath(p)" class="provider-byline">
                    <ProviderLogo :provider="p" />
                    {{ p.name }}
                  </PublishedLink>
                  <template v-if="!providers.length">{{ $t('guides.keyModels') }}</template>
                </dd>
              </div>
              <div>
                <dt>{{ $t('guides.verified') }}</dt>
                <dd>
                  <time :datetime="tool.verifiedAt">{{ formatDate(tool.verifiedAt!) }}</time>
                </dd>
              </div>
            </dl>
            <a :href="tool.websiteUrl" class="ct-link">{{ tool.name }} {{ $t('common.website') }}</a>
          </div>
        </template>
      </PageHero>
      <div v-if="guide" class="integration-guide">
        <GuideBody :content="guide" />
        <nav class="doc-toc" :aria-label="$t('guides.sections')">
          <p class="ct-kicker">{{ $t('guides.contents') }}</p>
          <ul>
            <li v-for="h in guide.headings" :key="h.id">
              <a :href="`#${h.id}`">{{ h.text }}</a>
            </li>
            <li><a href="#compatible-models">{{ $t('guides.compatibleModels') }}</a></li>
          </ul>
        </nav>
      </div>
      <section id="compatible-models" class="catalog-section">
        <h2>{{ $t('guides.compatibleModels') }}</h2>
        <template v-if="models.length">
          <p class="ct-body">
            {{ $t('guides.modelNote') }}
          </p>
          <div class="catalog-grid"><ModelCard v-for="model in models" :key="model.id" :model="model" /></div>
          <details class="integration-rates">
            <summary>{{ $t('guides.compareTiers') }}</summary>
            <PricingTable :rows="rows" />
          </details>
        </template>
        <p v-else class="ct-body">
          {{ $t('guides.useList') }} {{ tool.name }}{{ $t('guides.noIds') }}
        </p>
        <PublishedLink to="/pricing" class="ct-link">{{ $t('pricing.apiLink') }}</PublishedLink>
      </section>
      <section class="catalog-section">
        <h2>{{ $t('docs.related') }}</h2>
        <div class="resource-links">
          <PublishedLink v-for="d in docs" :key="d.id" :to="docPath(d)">{{ d.title }} →</PublishedLink>
        </div>
      </section>
    </div>
  </main>
</template>
