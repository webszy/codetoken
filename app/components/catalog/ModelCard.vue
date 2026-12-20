<script setup lang="ts">
import { gatewayAvailability, getEffectivePricing, modelPath, providerPath } from '~/lib/catalog'
import type { Model } from '~/types/catalog'
const { availabilityText, capabilityText, modelText, scopeCopy } = useSiteCopy()
const { formatNumber, formatUsd, formatDate } = useSiteFormat()
const props = defineProps<{ model: Model }>()
const rows = computed(() => getEffectivePricing(props.model.id))
const first = computed(() => rows.value[0]!)
const status = computed(() => gatewayAvailability(props.model, first.value.provider))
</script>

<template>
  <article class="ct-card catalog-card linked-card">
    <div class="card-top">
      <PublishedLink :to="providerPath(first.provider)" class="provider-byline">
        <ProviderLogo :provider="first.provider" />
        {{ first.provider.name }}
      </PublishedLink>
      <span class="availability" :data-status="status">{{ availabilityText[status] }}</span>
    </div>
    <div>
      <time v-if="model.release" class="ct-muted text-sm" :datetime="model.release.date">{{ formatDate(model.release.date) }}</time>
      <h3>{{ model.name }}</h3>
      <p v-if="modelText[model.id]?.description" class="ct-body">{{ modelText[model.id]?.description }}</p>
    </div>
    <p v-if="model.nativeCapabilities?.length" class="text-sm ct-muted">
      {{ $t('catalog.native') }} {{ model.nativeCapabilities.map((c) => capabilityText[c]).join(' · ') }}
    </p>
    <MediaRates v-if="first.quote?.media" :media="first.quote.media" compact />
    <dl v-else class="card-facts">
      <div>
        <dt>{{ $t('pricing.officialPair') }}</dt>
        <dd>{{ formatUsd(first.rates.official.input) }} / {{ formatUsd(first.rates.official.output) }}</dd>
      </div>
      <div>
        <dt>{{ $t('pricing.gatewayPair') }}</dt>
        <dd>{{ formatUsd(first.rates.effective.input) }} / {{ formatUsd(first.rates.effective.output) }}</dd>
      </div>
      <div>
        <dt>{{ $t('pricing.multiplier') }}</dt>
        <dd>
          {{
            first.rates.uniformMultiplier === null
              ? first.rates.comparable
                ? $t('catalog.byToken')
                : '—'
              : `${formatNumber(first.rates.uniformMultiplier, 4)}×`
          }}
        </dd>
      </div>
    </dl>
    <small v-if="!first.quote?.media" class="ct-muted">
      {{ $t('pricing.unit') }}
      <template v-if="first.quote">· {{ scopeCopy[first.quote.scopeKey]?.label }}</template>
      <template v-if="rows.length > 1">{{ $t('pricing.moreTiers') }}</template>
    </small>
    <PublishedLink class="ct-link card-main-link" :to="modelPath(model)" :aria-label="$t('catalog.viewName', { name: model.name })">
      {{ $t('catalog.viewModel') }}
      <span aria-hidden="true">→</span>
    </PublishedLink>
  </article>
</template>
