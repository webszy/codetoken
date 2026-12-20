<script setup lang="ts">
import { getEffectivePricing, getModels, modelPath, newestFirst } from '~/lib/catalog'
import { filterCatalog } from '~/lib/catalog-filters'
const { pages } = useSiteCopy()
const { homeCrumb, modelsCrumb } = useNavigationCrumbs()
const { filters, update, clear } = useCatalogFilters('models')
const entries = getModels().sort(newestFirst).map((m) => getEffectivePricing(m.id)[0]!)
const rows = computed(() => filterCatalog(entries, filters.value))
const crumbs = [homeCrumb, modelsCrumb]
usePageSeo(pages.models, crumbs, () =>
  rows.value.map(({ model }) => ({ name: model.name, path: modelPath(model) })),
)
</script>

<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero
        :crumbs="crumbs"
        :title="$t('catalog.title')"
        :description="$t('catalog.intro')"
      />
      <section class="catalog-section">
        <h2 class="sr-only">{{ $t('catalog.directory') }}</h2>
        <CatalogFilters :filters="filters" models @update="update" @clear="clear" />
        <div class="catalog-result">
          <p role="status" class="ct-kicker">
            {{ $t('catalog.modelCount', rows.length) }}
          </p>
          <span class="ct-muted text-sm">{{ $t('catalog.firstTier') }}</span>
        </div>
        <div v-if="rows.length" class="catalog-grid">
          <ModelCard v-for="{ model } in rows" :key="model.id" :model="model" />
        </div>
        <div v-else class="catalog-empty">
          <p>{{ $t('catalog.empty') }}</p>
          <button type="button" class="ct-link" @click="clear">{{ $t('common.clearFilters') }}</button>
        </div>
      </section>
    </div>
  </main>
</template>
