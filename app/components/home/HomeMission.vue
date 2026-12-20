<script setup lang="ts">
import { homePricingModel } from '~/data/verified-catalog'
import { getModelPricing, modelPath } from '~/lib/catalog'
import { tokenKinds } from '~/types/pricing'

const { home, labels, scopeCopy, tokenLabels } = useSiteCopy()
const { formatDate, formatUsd } = useSiteFormat()
const quotes = getModelPricing(homePricingModel.id)
const source = quotes[0]
const kinds = tokenKinds.filter(kind => quotes.some(quote => quote.official[kind] !== undefined))
</script>

<template>
  <section id="advantage" aria-labelledby="advantage-title" class="ct-section">
    <div class="ct-container ct-stack items-center text-center">
      <SectionHeading id="advantage-title" :copy="{ ...home.advantage, title: homePricingModel.name }" center />
      <div v-if="source" class="ct-card pricing-summary w-full p-4 md:p-8">
        <table class="catalog-table">
          <caption class="sr-only">{{ homePricingModel.name }} · {{ labels.official }} · {{ labels.unit }}</caption>
          <thead>
            <tr>
              <th scope="col">{{ labels.category }}</th>
              <th v-for="quote in quotes" :key="quote.id" scope="col">{{ scopeCopy[quote.scopeKey]?.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="kind in kinds" :key="kind">
              <th scope="row">{{ tokenLabels[kind] }}</th>
              <td v-for="quote in quotes" :key="quote.id">{{ formatUsd(quote.official[kind]) }}</td>
            </tr>
          </tbody>
        </table>
        <div class="price-sources mt-4 justify-center">
          <span>{{ labels.gateway }} · {{ labels.pricingPending }}</span>
          <span v-if="source.checkedAt">{{ $t('pricing.checked') }} <time :datetime="source.checkedAt">{{ formatDate(source.checkedAt) }}</time></span>
          <PublishedLink class="ct-link" :to="modelPath(homePricingModel)">{{ $t('catalog.viewModel') }} →</PublishedLink>
          <a v-if="source.sourceUrl" class="ct-link" :href="source.sourceUrl">{{ labels.source }} ↗</a>
        </div>
      </div>
      <p v-else class="ct-muted">{{ $t('pricing.pending') }}</p>
    </div>
  </section>
</template>
