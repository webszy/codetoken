<script setup lang="ts">
import { catalog, modelPath } from '~/lib/catalog'
import { priceAdvantage, tokenMultiplier } from '~/lib/pricing'
import { tokenKinds, type TokenKind } from '~/types/pricing'
const { home, labels, scopeCopy, tokenLabels } = useSiteCopy()
const { formatNumber } = useSiteFormat()
defineProps<{ compact?: boolean }>()
const priced = catalog.filter((r) => r.rates.comparable || r.quote?.publishedMix)
const selected = useLocaleFilter('comparison-tier', priced[0]?.id ?? '')
const entry = computed(() => priced.find((r) => r.id === selected.value))
const kind = useLocaleFilter<TokenKind>('comparison-kind', 'input')
const mix = computed(() => entry.value?.quote?.publishedMix)
const kinds = computed(() =>
  tokenKinds.filter((k) => entry.value && tokenMultiplier(entry.value.rates, k) !== null),
)
const advantage = computed(() => {
  if (mix.value) return priceAdvantage(mix.value.multiplier)
  const rates = entry.value?.rates
  return rates ? priceAdvantage(rates.uniformMultiplier ?? tokenMultiplier(rates, kind.value)) : null
})
const { t } = useI18n()
const metrics = computed(() => [
  { label: t('pricing.priceMultiplier'), value: advantage.value?.multiplier, suffix: '×' },
  { label: t('pricing.costSavings'), value: advantage.value?.savings, suffix: '%' },
  { label: t('pricing.capacity'), value: advantage.value?.capacity, suffix: '×' },
])
</script>

<template>
  <div class="pricing-summary" :class="{ compact }">
    <div v-if="entry" class="summary-scope">
      <p class="ct-kicker">{{ mix ? $t('pricing.mix') : $t('pricing.verified') }}</p>
      <PublishedLink class="price-model" :to="modelPath(entry.model)">{{ entry.model.name }}</PublishedLink>
      <small v-if="entry.quote" class="ct-muted">{{ scopeCopy[entry.quote.scopeKey]?.label }}</small>
      <label v-if="priced.length > 1" class="ct-field">
        {{ labels.model }}
        <select v-model="selected" class="ct-control" @change="kind = 'input'">
          <option v-for="r in priced" :key="r.id" :value="r.id">
            {{ r.model.name }} · {{ r.quote && scopeCopy[r.quote.scopeKey]?.label }}
          </option>
        </select>
      </label>
      <label v-if="!mix && entry.rates.uniformMultiplier === null && kinds.length" class="ct-field">
        {{ $t('pricing.tokenType') }}
        <select v-model="kind" class="ct-control">
          <option v-for="k in kinds" :key="k" :value="k">{{ tokenLabels[k] }}</option>
        </select>
      </label>
    </div>
    <dl class="summary-metrics">
      <div v-for="metric in metrics" :key="metric.label">
        <dt>{{ metric.label }}</dt>
        <dd>
          <template v-if="compact">
            {{ metric.value == null ? '—' : `${formatNumber(metric.value)}${metric.suffix}` }}
          </template>
          <RollNumber
            v-else
            :text="metric.value == null ? '—' : `${formatNumber(metric.value)}${metric.suffix}`"
          />
        </dd>
      </div>
    </dl>
    <p v-if="mix" class="ct-muted text-sm">
      {{ formatNumber(mix.inputShare * 100) }}{{ $t('pricing.inputShare') }} {{ formatNumber((1 - mix.inputShare) * 100) }}{{ $t('pricing.outputShare') }}
      {{ formatNumber(mix.cacheHitShare * 100) }}{{ $t('pricing.cachedShare') }}
      <a class="ct-link" :href="mix.sourceUrl">{{ $t('pricing.assumptions') }}</a>
    </p>
    <p v-else class="ct-muted text-sm">{{ entry ? home.capacityNote : labels.pricingPending }}</p>
    <p v-if="compact" class="mt-4 text-sm text-ice">
      {{ $t('pricing.prepaid') }}
    </p>
  </div>
</template>
