<script setup lang="ts">
import { modelPath, providerPath, type CatalogRow } from '~/lib/catalog'
const { labels, scopeCopy } = useSiteCopy()
const { formatNumber, formatUsd } = useSiteFormat()
const props = defineProps<{ rows: CatalogRow[] }>()
const units = computed(() => {
  const live = props.rows.filter(row => row.quote?.unit === 'MINUTE').length
  if (!live) return labels.unit
  if (live === props.rows.length) return scopeCopy.live!.label
  return `${labels.unit} · GPT-Live · ${scopeCopy.live!.label}`
})
</script>

<template>
  <div v-if="rows.length" class="price-panel">
    <span class="ct-kicker">{{ units }}</span>
    <div class="table-scroll" tabindex="0" role="region" :aria-label="$t('pricing.comparison')">
      <table class="catalog-table comparison-table">
        <caption class="sr-only">{{ $t('pricing.tableCaption') }} {{ units }}</caption>
        <thead>
          <tr>
            <th
              v-for="label in [
                labels.model,
                labels.inputPrice,
                labels.outputPrice,
                labels.gatewayInput,
                labels.gatewayOutput,
                labels.multiplier,
              ]"
              :key="label"
              scope="col"
            >
              {{ label }}
            </th>
          </tr>
        </thead>
        <tbody v-for="row in rows" :key="row.id">
          <tr>
            <th scope="row">
              <PublishedLink class="price-model" :to="modelPath(row.model)">{{ row.model.name }}</PublishedLink>
              <small>
                <PublishedLink class="ct-link" :to="providerPath(row.provider)">{{ row.provider.name }}</PublishedLink>
              </small>
              <small v-if="row.quote">{{ scopeCopy[row.quote.scopeKey]?.label }}</small>
            </th>
            <td v-if="row.quote?.media" colspan="5">
              <PublishedLink class="ct-link" :to="modelPath(row.model) + '#rates'">{{ $t('pricing.view') }} →</PublishedLink>
            </td>
            <template v-else>
              <td>{{ formatUsd(row.rates.official.input) }}</td>
              <td>{{ formatUsd(row.rates.official.output) }}</td>
              <td>{{ formatUsd(row.rates.effective.input) }}</td>
              <td>{{ formatUsd(row.rates.effective.output) }}</td>
              <td>
                {{
                  row.rates.uniformMultiplier == null
                    ? row.rates.comparable
                      ? labels.byKind
                      : '—'
                    : `${formatNumber(row.rates.uniformMultiplier, 4)}×`
                }}
              </td>
            </template>
          </tr>
          <tr>
            <td colspan="6" class="rate-details">
              <details v-if="row.quote">
                <summary>{{ $t('pricing.details') }}</summary>
                <p>{{ scopeCopy[row.quote.scopeKey]?.note }}</p>
                <TokenRateTable :row="row" />
              </details>
              <span v-else>{{ labels.pricingPending }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="ct-muted text-sm">{{ labels.tableNote }}</p>
  </div>
</template>
