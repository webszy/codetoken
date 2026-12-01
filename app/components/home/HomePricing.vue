<script setup lang="ts">
import { catalog, getModels, isAvailable } from '~/lib/catalog'
const { home } = useSiteCopy()
const featuredIds = new Set(
  getModels()
    .filter(isAvailable)
    .slice(0, 2)
    .map((model) => model.id),
)
const rows = catalog.filter((row) => featuredIds.has(row.model.id))
</script>

<template>
  <section id="pricing" aria-labelledby="pricing-title" class="ct-section ct-glow overflow-hidden">
    <div class="ct-container ct-stack relative">
      <SectionHeading id="pricing-title" :copy="home.pricing" center />
      <div class="ct-card min-w-0 p-4 md:p-8"><PricingTable :rows="rows" /></div>
      <div class="catalog-actions justify-center">
        <ActionLink href="/pricing" :label="$t('pricing.explore')" secondary />
        <PublishedLink to="/models" class="ct-link">{{ $t('catalog.viewModels') }}</PublishedLink>
      </div>
    </div>
  </section>
</template>
