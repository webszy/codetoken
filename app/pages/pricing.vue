<script setup lang="ts">
import { catalog, modelPath } from '~/lib/catalog'
import { filterCatalog } from '~/lib/catalog-filters'
const { billingTerms, pages, pricingFaq } = useSiteCopy()
const { homeCrumb } = useNavigationCrumbs()
const { t } = useI18n()
const crumbs = [homeCrumb, { name: t('nav.pricing'), path: '/pricing' }]
const { filters, update, clear } = useCatalogFilters('pricing')
const rows = computed(() => filterCatalog(catalog, filters.value))
const listed = computed(() => [...new Set(rows.value.map((r) => r.model))])
usePageSeo(pages.pricing, crumbs, () => listed.value.map((m) => ({ name: m.name, path: modelPath(m) })))
</script>

<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero
        :crumbs="crumbs"
        :eyebrow="$t('pricing.eyebrow')"
        :title="$t('pricing.title')"
        :description="$t('pricing.intro')"
      >
        <template #actions>
          <ActionLink />
          <PublishedLink to="/calculator" class="ct-link">{{ $t('calculator.estimateLink') }}</PublishedLink>
        </template>
        <template #aside><PricingSummary compact /></template>
      </PageHero>
      <section id="rates" class="catalog-section">
        <h2>{{ $t('pricing.compare') }}</h2>
        <p class="ct-body">
          {{ $t('pricing.introTable') }}
        </p>
        <CatalogFilters :filters="filters" @update="update" @clear="clear" />
        <p role="status" class="ct-kicker">
          {{ $t('catalog.modelCount', listed.length) }} · {{ $t('pricing.tierCount', rows.length) }}
        </p>
        <PricingTable v-if="rows.length" :rows="rows" />
        <div v-else class="catalog-empty">
          <p>{{ $t('pricing.empty') }}</p>
          <button type="button" class="ct-link" @click="clear">{{ $t('common.clearFilters') }}</button>
        </div>
      </section>
      <section class="catalog-section">
        <h2>{{ $t('pricing.billing') }}</h2>
        <dl class="billing-grid">
          <div v-for="term in billingTerms" :key="term.question">
            <dt>{{ term.question }}</dt>
            <dd>{{ term.answer }}</dd>
          </div>
        </dl>
        <PublishedLink to="/docs/billing/pricing" class="ct-link">{{ $t('pricing.billingGuide') }}</PublishedLink>
      </section>
      <HomeCalculator embedded />
      <CatalogFaq :title="$t('pricing.questions')" :items="pricingFaq" />
    </div>
  </main>
</template>
