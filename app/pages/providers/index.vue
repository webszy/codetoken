<script setup lang="ts">
import { getProviders, providerPath } from '~/lib/catalog'
const { pages } = useSiteCopy()
const { homeCrumb, providersCrumb } = useNavigationCrumbs()
const providers = getProviders()
const crumbs = [homeCrumb, providersCrumb]
usePageSeo(
  pages.providers,
  crumbs,
  providers.map((p) => ({ name: p.name, path: providerPath(p) })),
)
</script>

<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero
        :crumbs="crumbs"
        :title="$t('catalog.providersTitle')"
        :description="$t('catalog.providersIntro')"
      />
      <section class="catalog-section">
        <h2 class="sr-only">{{ $t('catalog.providersDirectory') }}</h2>
        <div class="catalog-grid"><ProviderCard v-for="p in providers" :key="p.id" :provider="p" /></div>
        <PublishedLink to="/models" class="ct-link">{{ $t('catalog.viewModels') }}</PublishedLink>
      </section>
    </div>
  </main>
</template>
