<script setup lang="ts">
import { integrations } from '~/data/integrations'
import { getProviders } from '~/lib/catalog'
import { filterIntegrations, getIndexableIntegrations, integrationPath } from '~/lib/developer-directory'
const { developerPages, toolCategories, toolStatuses } = useSiteCopy()
const { homeCrumb, integrationsCrumb } = useNavigationCrumbs()
const { localizeTool } = useDeveloperDirectory()
const crumbs = [homeCrumb, integrationsCrumb]
const route = useRoute()
const router = useRouter()
const keys = ['q', 'category', 'provider', 'status'] as const
function readFilters() {
  const value = (key: string) => typeof route.query[key] === 'string' ? String(route.query[key]).slice(0, 120) : ''
  return { q: value('q'), category: Object.hasOwn(toolCategories, value('category')) ? value('category') : '',
    provider: getProviders().some(p => p.id === value('provider')) ? value('provider') : '',
    status: Object.hasOwn(toolStatuses, value('status')) ? value('status') : '' }
}
const filters = reactive(readFilters())
watch(() => route.query, () => Object.assign(filters, readFilters()))
watch(filters, () => {
  if (keys.every(k => filters[k] === readFilters()[k])) return
  const query = Object.fromEntries(Object.entries(route.query).filter(([key]) => !keys.some(k => k === key)))
  for (const k of keys) if (filters[k]) query[k] = filters[k]
  void router.replace({ path: route.path, query, hash: route.hash })
})
const results = computed(() =>
  filterIntegrations(filters.q, filters.category, filters.provider, filters.status).map(localizeTool),
)
const categories = Object.entries(toolCategories).filter(([id]) =>
  integrations.some((t) => t.category === id),
)
const providerChoices = getProviders().filter((p) =>
  integrations.some((t) => t.supportedProviderIds.includes(p.id)),
)
const statuses = Object.entries(toolStatuses).filter(([id]) => integrations.some((t) => t.status === id))
const groups = computed(() =>
  categories
    .map(([id, label]) => ({ id, label, tools: results.value.filter((t) => t.category === id) }))
    .filter((g) => g.tools.length),
)
const clear = () => Object.assign(filters, { q: '', category: '', provider: '', status: '' })
usePageSeo(
  developerPages.integrations,
  crumbs,
  getIndexableIntegrations().map((t) => ({ name: t.name, path: integrationPath(t) })),
)
</script>
<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero
        :crumbs="crumbs"
        :eyebrow="$t('guides.forDevelopers')"
        :title="$t('guides.title')"
        :description="developerPages.integrations.description"
      >
        <template #actions>
          <ActionLink />
          <PublishedLink to="/docs/getting-started" class="ct-link">{{ $t('guides.quickStartLink') }}</PublishedLink>
        </template>
      </PageHero>
      <div class="catalog-filter-panel">
        <div class="catalog-controls">
          <label class="ct-field">
            {{ $t('guides.toolName') }}
            <input
              v-model="filters.q"
              type="search"
              class="ct-control"
              :placeholder="$t('guides.search')"
              autocomplete="off"
            >
          </label>
          <label class="ct-field">
            {{ $t('guides.category') }}
            <select v-model="filters.category" class="ct-control">
              <option value="">{{ $t('guides.allCategories') }}</option>
              <option v-for="[id, label] in categories" :key="id" :value="id">{{ label }}</option>
            </select>
          </label>
          <label class="ct-field">
            {{ $t('catalog.provider') }}
            <select v-model="filters.provider" class="ct-control">
              <option value="">{{ $t('catalog.allProviders') }}</option>
              <option v-for="p in providerChoices" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </label>
          <label class="ct-field">
            {{ $t('guides.status') }}
            <select v-model="filters.status" class="ct-control">
              <option value="">{{ $t('guides.allStatuses') }}</option>
              <option v-for="[id, label] in statuses" :key="id" :value="id">{{ label }}</option>
            </select>
          </label>
        </div>
        <button
          v-if="Object.values(filters).some(Boolean)"
          type="button"
          class="ct-link text-sm"
          @click="clear"
        >
          {{ $t('common.clearFilters') }}
        </button>
      </div>
      <p role="status" class="ct-muted mt-5 text-sm">
        {{
          results.length
            ? $t('guides.toolCount', results.length)
            : $t('guides.empty')
        }}
      </p>
      <section v-for="group in groups" :key="group.id" class="catalog-section directory-group">
        <h2>{{ group.label }}</h2>
        <div class="catalog-grid">
          <IntegrationCard v-for="tool in group.tools" :key="tool.id" :tool="tool" />
        </div>
      </section>
    </div>
  </main>
</template>
