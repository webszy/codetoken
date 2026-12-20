<script setup lang="ts">
import type { CatalogRow } from '~/lib/catalog'
import { priceAdvantage, tokenMultiplier } from '~/lib/pricing'
import { tokenKinds } from '~/types/pricing'
const { labels, tokenLabels } = useSiteCopy()
const { formatDate, formatNumber, formatUsd } = useSiteFormat()
const props = defineProps<{ row: CatalogRow }>()
const breakdown = computed(() =>
  tokenKinds
    .filter((kind) => !props.row.quote?.notApplicable?.includes(kind))
    .map((kind) => {
      const multiplier = tokenMultiplier(props.row.rates, kind)
      return { kind, multiplier, savings: priceAdvantage(multiplier)?.savings }
    }),
)
</script>

<template>
  <div class="rate-breakdown">
    <MediaRates v-if="row.quote?.media" :media="row.quote.media" />
    <div v-else class="table-scroll" role="region" :aria-label="`${row.model.name} · ${labels.priceTable}`" tabindex="0">
      <table class="catalog-table token-table">
        <caption class="sr-only">{{ row.model.name }} {{ $t('pricing.byToken') }} {{ labels.unit }}</caption>
        <thead>
          <tr>
            <th scope="col">{{ $t('pricing.tokenType') }}</th>
            <th scope="col">{{ $t('pricing.official') }}</th>
            <th scope="col">{{ $t('pricing.gateway') }}</th>
            <th scope="col">{{ $t('pricing.multiplier') }}</th>
            <th scope="col">{{ $t('pricing.savings') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ kind, multiplier, savings } in breakdown" :key="kind">
            <th scope="row">{{ tokenLabels[kind] }}</th>
            <td>{{ formatUsd(row.rates.official[kind]) }}</td>
            <td>{{ formatUsd(row.rates.effective[kind]) }}</td>
            <td>{{ multiplier == null ? '—' : `${formatNumber(multiplier, 4)}×` }}</td>
            <td>{{ savings == null ? '—' : `${formatNumber(savings)}%` }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="!row.rates.comparable" class="ct-muted text-sm">
      {{ $t('pricing.unconfirmed') }}
    </p>
    <div v-if="row.quote" class="price-sources">
      <span v-if="row.quote.checkedAt">
        {{ $t('pricing.checked') }}
        <time :datetime="row.quote.checkedAt">{{ formatDate(row.quote.checkedAt) }}</time>
      </span>
      <span v-if="row.quote.updatedAt">
        {{ $t('pricing.effective') }}
        <time :datetime="row.quote.updatedAt">{{ formatDate(row.quote.updatedAt) }}</time>
      </span>
      <a v-if="row.quote.sourceUrl" class="ct-link" :href="row.quote.sourceUrl">{{ labels.source }} ↗</a>
      <a v-if="row.quote.gatewaySourceUrl" class="ct-link" :href="row.quote.gatewaySourceUrl">
        {{ $t('pricing.gatewayLink') }}
      </a>
    </div>
  </div>
</template>
