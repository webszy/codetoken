<script setup lang="ts">
import {
  gatewayAvailability,
  getEffectivePricing,
  getModelBySlug,
  getRelatedModels,
  modelPath,
  providerPath,
} from '~/lib/catalog'
import { site } from '~/data/site'
const { availabilityText, capabilityText, modelText, labels, scopeCopy } = useSiteCopy()
const { formatDate, formatNumber } = useSiteFormat()
const { homeCrumb, modelsCrumb } = useNavigationCrumbs()
definePageMeta({ key: (route) => route.path })
const model = getModelBySlug(String(useRoute().params.slug))
if (!model) throw createError({ statusCode: 404, statusMessage: 'Model not found', fatal: true })
const copy = modelText[model.id]!
const rows = getEffectivePricing(model.id)
const provider = rows[0]!.provider
const status = gatewayAvailability(model, provider)
const related = getRelatedModels(model)
const crumbs = [homeCrumb, modelsCrumb, { name: model.name, path: modelPath(model) }]
usePageSeo(copy.seo, crumbs)
</script>

<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero :crumbs="crumbs" :title="model.listingSourceUrl ? $t('catalog.modelApi', { name: model.name }) : model.name" :description="copy.description">
        <template #label>
          <PublishedLink class="provider-byline" :to="providerPath(provider)">
            <ProviderLogo :provider="provider" />
            {{ provider.name }}
          </PublishedLink>
          <span class="availability" :data-status="status">{{ availabilityText[status] }}</span>
        </template>
        <template #actions>
          <ActionLink v-if="model.listingSourceUrl" />
          <ActionLink href="#rates" :label="$t('pricing.view')" :secondary="!!model.listingSourceUrl" />
        </template>
        <template #aside>
          <div class="fact-panel">
            <template v-if="model.release">
              <div class="price-sources">
                <time :datetime="model.release.date">{{ formatDate(model.release.date) }}</time>
                <a class="ct-link" :href="model.release.sourceUrl">{{ $t('catalog.releaseNotes') }} ↗</a>
              </div>
              <CopyBlock :label="$t('catalog.nativeId', { provider: provider.name })" :text="model.release.nativeId" />
              <p v-if="!model.listingSourceUrl" class="ct-muted text-sm">{{ $t('catalog.nativeOnly') }}</p>
            </template>
            <CopyBlock v-if="model.apiModelId" :label="$t('catalog.apiId')" :text="model.apiModelId" />
            <CopyBlock v-if="model.listingSourceUrl" :label="$t('catalog.gatewayHost')" :text="site.gatewayOrigin" />
            <a v-if="model.listingSourceUrl" class="ct-link text-sm" :href="model.listingSourceUrl">
              {{ $t('catalog.gatewayListing') }}
            </a>
          </div>
        </template>
      </PageHero>
      <section id="rates" class="catalog-section">
        <h2>{{ model.name }} {{ $t('pricing.rates') }}</h2>
        <p v-if="!rows[0]?.quote?.media" class="ct-body">{{ labels.unit }}. {{ labels.tableNote }}</p>
        <article v-for="row in rows" :key="row.id" class="ct-card tier-card">
          <h3>{{ row.quote ? scopeCopy[row.quote.scopeKey]?.label : $t('pricing.pending') }}</h3>
          <p v-if="row.quote" class="ct-body">{{ scopeCopy[row.quote.scopeKey]?.note }}</p>
          <TokenRateTable :row="row" />
        </article>
      </section>
      <section v-if="model.specUrl" class="catalog-section">
        <h2>{{ $t('catalog.capabilities') }}</h2>
        <p class="ct-body">
          {{ $t('catalog.specsFor') }} {{ provider.name }}{{ $t('catalog.nativeNote') }}
        </p>
        <dl class="billing-grid">
          <div v-if="model.contextWindow">
            <dt>{{ $t('catalog.context') }}</dt>
            <dd>{{ formatNumber(model.contextWindow, 0) }} {{ $t('common.tokens') }}</dd>
          </div>
          <div v-if="model.maxOutputTokens">
            <dt>{{ $t('catalog.maxOutput') }}</dt>
            <dd>{{ formatNumber(model.maxOutputTokens, 0) }} {{ $t('common.tokens') }}</dd>
          </div>
          <div v-if="model.nativeCapabilities?.length">
            <dt>{{ $t('catalog.nativeFeatures') }}</dt>
            <dd>{{ model.nativeCapabilities.map((c) => capabilityText[c]).join(' · ') }}</dd>
          </div>
          <div v-if="model.capabilities?.length">
            <dt>{{ $t('catalog.gatewayFeatures') }}</dt>
            <dd>{{ model.capabilities.map((c) => capabilityText[c]).join(' · ') }}</dd>
          </div>
        </dl>
        <a :href="model.specUrl" class="ct-link">{{ model.name }} {{ $t('catalog.specs') }}</a>
      </section>
      <section class="catalog-section">
        <h2>{{ $t('catalog.useCases') }}</h2>
        <ul class="use-cases">
          <li v-for="use in copy.uses" :key="use">{{ use }}</li>
        </ul>
      </section>
      <ProviderStatusSummary :provider="provider" model />
      <AccessGuide v-if="model.listingSourceUrl" :provider="provider" :model="model" />
      <HomeCalculator v-if="!rows[0]?.quote?.media" :key="model.id" :initial-model-id="model.id" embedded />
      <CatalogFaq :title="$t('catalog.questions', { name: model.name })" :items="copy.faq" />
      <section v-if="related.length" class="catalog-section">
        <h2>{{ $t('catalog.relatedModels') }}</h2>
        <div class="catalog-grid"><ModelCard v-for="other in related" :key="other.id" :model="other" /></div>
      </section>
    </div>
  </main>
</template>
