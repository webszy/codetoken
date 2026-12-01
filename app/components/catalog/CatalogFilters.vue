<script setup lang="ts">
import { getModels, getProviders } from '~/lib/catalog'
import type { CatalogFilters } from '~/lib/catalog-filters'
const { availabilityText, capabilityText, sortLabels } = useSiteCopy()
defineProps<{ filters: CatalogFilters; models?: boolean }>()
const emit = defineEmits<{ update: [change: Partial<CatalogFilters>]; clear: [] }>()
const capabilities = [...new Set(getModels().flatMap((m) => m.nativeCapabilities ?? []))]
const providers = getProviders()
function fieldValue(event: Event) {
  return (event.target as HTMLInputElement | HTMLSelectElement).value
}
</script>

<template>
  <div class="catalog-filter-panel">
    <div class="ct-tabs" role="group" :aria-label="$t('catalog.filterProvider')">
      <button
        type="button"
        :aria-pressed="filters.provider === 'all'"
        @click="emit('update', { provider: 'all' })"
      >
        {{ $t('nav.allModels') }}
      </button>
      <button
        v-for="p in providers"
        :key="p.id"
        type="button"
        :aria-pressed="filters.provider === p.slug"
        @click="emit('update', { provider: p.slug })"
      >
        {{ p.name }}
      </button>
    </div>
    <div class="catalog-controls">
      <label class="ct-field">
        {{ $t('catalog.searchModels') }}
        <input
          type="search"
          class="ct-control"
          :value="filters.q"
          :placeholder="$t('catalog.searchHint')"
          @input="emit('update', { q: fieldValue($event) })"
        >
      </label>
      <label class="ct-field">
        {{ $t('catalog.availability') }}
        <select
          class="ct-control"
          :value="filters.availability"
          @change="emit('update', { availability: fieldValue($event) as CatalogFilters['availability'] })"
        >
          <option value="all">{{ $t('catalog.anyAvailability') }}</option>
          <option v-for="(text, key) in availabilityText" :key="key" :value="key">{{ text }}</option>
        </select>
      </label>
      <label v-if="models && capabilities.length" class="ct-field">
        {{ $t('catalog.nativeCapability') }}
        <select
          class="ct-control"
          :value="filters.capability"
          @change="emit('update', { capability: fieldValue($event) as CatalogFilters['capability'] })"
        >
          <option value="all">{{ $t('catalog.anyCapability') }}</option>
          <option v-for="key in capabilities" :key="key" :value="key">{{ capabilityText[key] }}</option>
        </select>
      </label>
      <label class="ct-field">
        {{ $t('catalog.sort') }}
        <select
          class="ct-control"
          :value="filters.sort"
          @change="emit('update', { sort: fieldValue($event) as CatalogFilters['sort'] })"
        >
          <option v-for="(text, key) in sortLabels" :key="key" :value="key">{{ text }}</option>
        </select>
      </label>
    </div>
    <button type="button" class="ct-link text-sm" @click="emit('clear')">{{ $t('common.clearFilters') }}</button>
  </div>
</template>
