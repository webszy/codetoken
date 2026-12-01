<script setup lang="ts">
import { searches } from '#build/developer-guides'
import { docPath } from '~/lib/developer-directory'
const { docCategories } = useSiteCopy()
const { docs, locale } = useDeveloperDirectory()
const { data: search } = await useAsyncData<Record<string, string>>(`docs-search-${locale}`, searches[locale])
const query = useLocaleFilter<string>('docs-search', '')
const open = ref(false)
const needle = computed(() => query.value.trim().toLowerCase())
const matches = computed(() =>
  docs.filter((d) =>
    `${d.title} ${d.description} ${search.value?.[d.id] ?? ''}`
      .toLowerCase()
      .includes(needle.value),
  ),
)
</script>
<template>
  <nav class="docs-nav" :aria-label="$t('docs.documentation')">
    <button
      type="button"
      class="docs-nav-toggle"
      :aria-expanded="open"
      aria-controls="docs-navigation"
      @click="open = !open"
    >
      {{ $t('docs.browse') }}
      <span aria-hidden="true">{{ open ? '−' : '+' }}</span>
    </button>
    <div id="docs-navigation" class="docs-nav-content" :class="{ 'mobile-open': open }">
      <PublishedLink to="/docs" class="docs-home">{{ $t('docs.documentation') }}</PublishedLink>
      <label class="ct-field">
        <span class="sr-only">{{ $t('docs.search') }}</span>
        <input
          v-model="query"
          type="search"
          class="ct-control"
          :placeholder="$t('docs.searchHint')"
          autocomplete="off"
        >
      </label>
      <template v-if="needle">
        <p class="ct-muted text-sm" role="status">
          {{ matches.length ? $t('docs.matches', matches.length) : $t('docs.noMatches') }}
        </p>
        <ul>
          <li v-for="doc in matches" :key="doc.id">
            <PublishedLink :to="docPath(doc)">{{ doc.title }}</PublishedLink>
          </li>
        </ul>
        <button type="button" class="ct-link text-sm" @click="query = ''">{{ $t('docs.clearSearch') }}</button>
      </template>
      <template v-else>
        <div v-for="(label, category) in docCategories" :key="category" class="docs-nav-group">
          <p class="ct-kicker">{{ label }}</p>
          <ul>
            <li v-for="doc in docs.filter((d) => d.category === category)" :key="doc.id">
              <PublishedLink :to="docPath(doc)">{{ doc.title }}</PublishedLink>
            </li>
          </ul>
        </div>
      </template>
    </div>
  </nav>
</template>
