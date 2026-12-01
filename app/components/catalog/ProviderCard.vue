<script setup lang="ts">
import { getModelsByProvider, getProviderPricingSummary, isAvailable, providerPath } from '~/lib/catalog'
import type { Provider } from '~/types/catalog'
const { availabilityText, providerText } = useSiteCopy()
const { formatUsd } = useSiteFormat()
const props = defineProps<{ provider: Provider }>()
const copy = computed(() => providerText[props.provider.id])
const summary = computed(() => getProviderPricingSummary(props.provider.id))
const families = computed(
  () =>
    [
      ...new Set(
        getModelsByProvider(props.provider.id)
          .filter(isAvailable)
          .map((m) => m.family),
      ),
    ].join(' / ') || props.provider.family,
)
</script>

<template>
  <article :id="`provider-${provider.slug}`" class="ct-card catalog-card linked-card">
    <div class="card-top">
      <ProviderLogo :provider="provider" />
      <span class="availability" :data-status="provider.status">{{ availabilityText[provider.status] }}</span>
    </div>
    <div>
      <p class="ct-kicker">{{ families }}</p>
      <h3>{{ provider.name }}</h3>
      <p v-if="copy?.description" class="ct-body">{{ copy.description }}</p>
    </div>
    <dl class="card-facts">
      <div>
        <dt>{{ $t('catalog.availableModels') }}</dt>
        <dd>{{ summary.availableCount }}</dd>
      </div>
      <div>
        <dt>{{ summary.basis === 'effective' ? $t('pricing.gatewayInput') : $t('pricing.officialInput') }} {{ $t('pricing.perMillion') }}</dt>
        <dd>
          {{ formatUsd(summary.min) }}
          <template v-if="summary.max !== summary.min">– {{ formatUsd(summary.max) }}</template>
        </dd>
      </div>
    </dl>
    <PublishedLink
      :to="providerPath(provider)"
      class="ct-link card-main-link"
      :aria-label="$t('catalog.exploreName', { name: provider.name })"
    >
      {{ $t('catalog.exploreModels') }}
      <span aria-hidden="true">→</span>
    </PublishedLink>
  </article>
</template>
