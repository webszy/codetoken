<script setup lang="ts">
import { homePricingEstimateMultiplier as multiplier, homePricingModel } from '~/data/verified-catalog'
import { getModelPricing, modelPath } from '~/lib/catalog'
import { scaleRate } from '~/lib/pricing'
import { tokenKinds } from '~/types/pricing'

const { home, labels, scopeCopy, tokenLabels } = useSiteCopy()
const { formatDate, formatNumber, formatUsd } = useSiteFormat()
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
          <caption class="sr-only">{{ homePricingModel.name }} · {{ labels.unit }}</caption>
          <thead>
            <tr>
              <th scope="col" class="category">{{ labels.category }}</th>
              <th scope="col" class="tier">{{ home.advantage.inputLength }}</th>
              <th scope="col">{{ labels.official }}</th>
              <th scope="col" class="estimate">
                {{ home.advantage.estimate }}
                <span class="multiplier">{{ formatNumber(multiplier) }}×</span>
              </th>
            </tr>
          </thead>
          <tbody v-for="kind in kinds" :key="kind">
            <tr v-for="(quote, index) in quotes" :key="quote.id">
              <th v-if="index === 0" scope="rowgroup" class="category" :rowspan="quotes.length">{{ tokenLabels[kind] }}</th>
              <th scope="row" class="tier">{{ scopeCopy[quote.scopeKey]?.label }}</th>
              <td>{{ formatUsd(quote.official[kind]) }}</td>
              <td class="estimate">{{ formatUsd(scaleRate(quote.official[kind], multiplier)) }}</td>
            </tr>
          </tbody>
        </table>
        <div class="price-sources mt-4 justify-center">
          <span>{{ labels.estimateNote }}</span>
          <span v-if="source.checkedAt">{{ home.advantage.checked }} <time :datetime="source.checkedAt">{{ formatDate(source.checkedAt) }}</time></span>
          <PublishedLink class="ct-link" :to="modelPath(homePricingModel)">{{ $t('catalog.viewModel') }} →</PublishedLink>
          <a v-if="source.sourceUrl" class="ct-link" :href="source.sourceUrl">{{ labels.source }} ↗</a>
        </div>
      </div>
      <p v-else class="ct-muted">{{ $t('pricing.pending') }}</p>
    </div>
  </section>
</template>

<style scoped>
.catalog-table :is(th, td) {
  padding: 0.55rem clamp(0.5rem, 3vw - 1rem, 1rem);
  vertical-align: middle;
}
.catalog-table th {
  text-wrap: balance;
  word-break: keep-all;
}
.catalog-table tr .tier {
  text-align: left;
}
tbody .tier {
  color: var(--muted-foreground);
  font-size: 0.83rem;
  font-weight: 400;
}
.catalog-table th.estimate {
  color: var(--primary-foreground);
  background: linear-gradient(110deg, var(--navy), var(--electric));
}
.multiplier {
  display: inline-block;
  margin-left: 0.35rem;
  padding: 0.12rem 0.45rem;
  border-radius: 1rem;
  background: var(--ice);
  color: var(--navy);
  font-weight: 700;
}
.catalog-table td.estimate {
  color: color-mix(in srgb, var(--sky) 75%, white);
  background: color-mix(in srgb, var(--electric) 20%, transparent);
  font-size: 1rem;
  font-weight: 650;
}
@media (max-width: 48rem) {
  .catalog-table, thead, tbody {
    display: block;
  }
  tr {
    display: grid;
    grid-template-columns: 1.15fr 0.95fr 1.3fr;
  }
  .catalog-table :is(th, td) {
    display: grid;
    align-content: center;
    padding: 0.5rem 0.3rem;
  }
  .catalog-table thead .category {
    display: none;
  }
  tbody .category {
    grid-column: 1 / -1;
    padding-top: 0.85rem;
  }
  .catalog-table thead, tbody .tier {
    font-size: 0.75rem;
  }
  .multiplier {
    justify-self: end;
    margin: 0.25rem 0 0;
  }
}
</style>
