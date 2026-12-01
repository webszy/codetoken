<script setup lang="ts">
import { providers } from '~/data/providers'
import type { ProviderId } from '~/types/catalog'
import type { IncidentFeed, StatusIncident, StatusSummary } from '~/types/status'
import { uniqueIncidents } from '../../../shared/status'
const { freshnessLabel, incidentLabel, incidentSourceLabel, statusCopy: t } = useSiteCopy()
const props = defineProps<{ summary: StatusSummary | null; history?: boolean }>()
const filter = useLocaleFilter<'all' | 'codetoken' | ProviderId>(props.history ? 'incident-history' : 'active-incidents', 'all')
const limit = ref(6)
watch(filter, () => { limit.value = 6 })
const filters = [{ id: 'all', name: t.all }, { id: 'codetoken', name: t.codeToken }, ...providers] as const
const feeds = computed<IncidentFeed[]>(() => {
  if (!props.summary) return []
  const key = props.history ? 'history' : 'active'
  const selected = props.summary.providers.filter(p => filter.value === 'all' || filter.value === p.providerId)
  return [...(filter.value === 'all' || filter.value === 'codetoken' ? [props.summary.codeTokenIncidents[key]] : []), ...selected.map(p => p[key])]
})
const items = computed(() => uniqueIncidents(feeds.value.flatMap(f => f.items)))
const incomplete = computed(() => !feeds.value.length || feeds.value.some(f => !f.complete || f.source.freshness !== 'fresh'))
const emptyText = computed(() => {
  if (!feeds.value.some(f => f.source.freshness !== 'unavailable')) return t.incidentsUnavailable
  if (props.history) return t.emptyHistory
  return incomplete.value ? t.partialActive : t.emptyActive
})
function sourceName(i: StatusIncident) {
  return [providers.find(p => p.id === i.providerId)?.name, incidentSourceLabel[i.source]].filter(Boolean).join(' · ')
}
</script>
<template>
  <section class="catalog-section">
    <h2>{{ history ? t.history : t.active }}</h2>
    <label v-if="history" class="incident-filter">{{ t.filter }}
      <select v-model="filter"><option v-for="option in filters" :key="option.id" :value="option.id">{{ option.name }}</option></select>
    </label>
    <p v-if="!items.length" class="catalog-empty">{{ emptyText }}</p>
    <ul v-else class="incident-list">
      <li v-for="i in items.slice(0, history ? limit : undefined)" :key="`${i.source}/${i.providerId}/${i.id}`">
        <div class="status-caption"><span>{{ sourceName(i) }}</span><span>{{ incidentLabel[i.status] }}</span><span v-if="i.statusSource?.freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</span></div>
        <h3><a v-if="i.url" :href="i.url" class="ct-link" rel="external noopener">{{ i.title }} ↗</a><span v-else>{{ i.title }}</span></h3>
        <p v-if="i.components.length" class="status-meta">{{ i.components.join(' · ') }}</p>
        <div class="status-caption">
          <SourceTime :label="t.started" :value="i.startedAt" /><SourceTime :label="t.incidentUpdated" :value="i.updatedAt" />
          <SourceTime v-if="i.statusSource?.freshness === 'stale'" :label="t.lastFetched" :value="i.statusSource.lastSuccessfulFetchAt" />
        </div>
      </li>
    </ul>
    <button v-if="history && items.length > limit" type="button" class="status-button" @click="limit += 10">{{ t.more }}</button>
    <p v-if="incomplete" class="status-meta">{{ t.limitedIncidents }} <template v-if="filter === 'all' || filter === 'codetoken'">{{ t.codeTokenMissing }}</template></p>
  </section>
</template>
