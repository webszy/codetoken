<script setup lang="ts">
import { site } from '~/data/site'
import {
  catalog,
  getModelsByProvider,
  getProviderBySlug,
  getProviders,
  isAvailable,
  modelPath,
  newestFirst,
  providerPath,
} from '~/lib/catalog'
const { availabilityText, providerText } = useSiteCopy()
const { homeCrumb, providersCrumb } = useNavigationCrumbs()
definePageMeta({ key: (route) => route.path })
const provider = getProviderBySlug(String(useRoute().params.slug))
if (!provider) throw createError({ statusCode: 404, statusMessage: 'Provider not found', fatal: true })
const copy = providerText[provider.id]
const models = getModelsByProvider(provider.id).sort(newestFirst)
const available = models.filter(isAvailable)
const families = [...new Set(available.map((m) => m.family))].join(' / ')
const rows = catalog.filter((row) => row.provider.id === provider.id)
const related = getProviders().filter((p) => p.id !== provider.id)
const crumbs = [homeCrumb, providersCrumb, { name: provider.name, path: providerPath(provider) }]
usePageSeo(
  copy.seo,
  crumbs,
  models.map((m) => ({ name: m.name, path: modelPath(m) })),
)
</script>

<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero :crumbs="crumbs" :title="copy.heading" :description="copy.description">
        <template #label>
          <ProviderLogo :provider="provider" />
          <span class="ct-kicker">{{ provider.name }}</span>
          <span class="availability" :data-status="provider.status">
            {{ availabilityText[provider.status] }}
          </span>
        </template>
        <template #actions>
          <ActionLink />
          <ActionLink :href="`/pricing?provider=${provider.slug}`" :label="$t('pricing.view')" secondary />
        </template>
        <template #aside>
          <div class="fact-panel">
            <CopyBlock :label="$t('catalog.gatewayHost')" :text="site.gatewayOrigin" />
            <dl class="card-facts">
              <div>
                <dt>{{ $t('catalog.availableModels') }}</dt>
                <dd>{{ available.length }}</dd>
              </div>
              <div v-if="families">
                <dt>{{ $t('catalog.families') }}</dt>
                <dd>{{ families }}</dd>
              </div>
            </dl>
          </div>
        </template>
      </PageHero>
      <section class="catalog-section">
        <h2>{{ $t('catalog.working') }} {{ provider.name }}</h2>
        <p class="ct-body">{{ copy.overview }}</p>
        <p class="price-sources">
          <a class="ct-link" :href="provider.websiteUrl">{{ provider.name }} {{ $t('common.website') }}</a>
          <a class="ct-link" :href="provider.pricingUrl">{{ $t('pricing.officialLink') }}</a>
          <a v-if="provider.gatewaySourceUrl" class="ct-link" :href="provider.gatewaySourceUrl">
            {{ $t('catalog.gatewayListing') }}
          </a>
        </p>
      </section>
      <section class="catalog-section">
        <h2>{{ $t('catalog.supported') }}</h2>
        <div v-if="models.length" class="catalog-grid">
          <ModelCard v-for="model in models" :key="model.id" :model="model" />
        </div>
        <p v-else class="catalog-empty">
          {{ $t('catalog.unconfirmed') }}
          <a class="ct-link" :href="site.platformUrl">{{ $t('catalog.checkPlatform') }}</a>
        </p>
      </section>
      <section id="rates" class="catalog-section">
        <h2>{{ provider.name }} {{ $t('pricing.rates') }}</h2>
        <PricingTable v-if="rows.length" :rows="rows" />
        <p v-else class="catalog-empty">
          {{ $t('pricing.providerPending') }}
          <a class="ct-link" :href="provider.pricingUrl">{{ provider.name }} {{ $t('pricing.reference') }}</a>
        </p>
        <PublishedLink class="ct-link" :to="`/calculator?provider=${provider.slug}`">{{ $t('calculator.estimateVerb') }} {{ provider.name }} {{ $t('calculator.costs') }}</PublishedLink>
      </section>
      <ProviderStatusSummary :provider="provider" />
      <AccessGuide :provider="provider"  />
      <CatalogFaq :title="$t('catalog.questions', { name: provider.name })" :items="copy.faq" />
      <section class="catalog-section">
        <h2>{{ $t('catalog.relatedProviders') }}</h2>
        <div class="catalog-grid"><ProviderCard v-for="p in related" :key="p.id" :provider="p" /></div>
      </section>
    </div>
  </main>
</template>
