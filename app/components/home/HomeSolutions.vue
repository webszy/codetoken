<script setup lang="ts">
import { getProviders } from '~/lib/catalog'
const { home } = useSiteCopy()
const providers = getProviders()
</script>

<template>
  <section id="models" aria-labelledby="models-title" class="ct-section">
    <div class="ct-container ct-stack">
      <SectionHeading id="models-title" :copy="home.models" center />
      <div class="catalog-grid">
        <ProviderCard v-for="provider in providers" :key="provider.id" :provider="provider" />
      </div>
      <div class="catalog-actions justify-center">
        <PublishedLink class="ct-link" to="/providers">{{ $t('catalog.viewProviders') }}</PublishedLink>
        <PublishedLink class="ct-link" to="/models">{{ $t('catalog.viewModels') }}</PublishedLink>
      </div>
    </div>
  </section>
</template>
