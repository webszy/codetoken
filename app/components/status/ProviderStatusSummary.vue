<script setup lang="ts">
import type { Provider } from '~/types/catalog'
const { statusCopy: t } = useSiteCopy()
const props = defineProps<{ provider: Provider; model?: boolean }>()
const { data } = useServiceStatus()
const report = computed(() => data.value?.providers.find(p => p.providerId === props.provider.id))
</script>
<template>
  <section class="catalog-section">
    <h2>{{ provider.name }} · {{ t.providerLevel }}</h2>
    <p v-if="model" class="ct-body">{{ t.modelScope }}</p>
    <dl class="compact-service ct-card">
      <div>
        <dt>{{ t.access }}</dt>
        <dd v-if="!report?.access.source.url"><StatusIndicator state="development" /></dd>
        <template v-else>
          <dd><StatusIndicator :state="report.access.status" :freshness="report.access.source.freshness" /></dd>
          <dd><SourceTime :label="t.updated" :value="report.access.source.observedAt" /></dd>
        </template>
      </div>
      <div><dt>{{ t.official }}</dt><dd><StatusIndicator :state="report?.official.status" :freshness="report?.official.source.freshness" /></dd>
        <dd><SourceTime :label="t.lastFetched" :value="report?.official.source.lastSuccessfulFetchAt" /></dd></div>
    </dl>
    <PublishedLink class="ct-link" :to="`/status#${provider.slug}`">{{ t.systemLink }} →</PublishedLink>
  </section>
</template>
