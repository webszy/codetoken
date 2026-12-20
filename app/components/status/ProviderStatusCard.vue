<script setup lang="ts">
import type { Provider } from '~/types/catalog'
import type { ProviderReport } from '~/types/status'
import { providerPath } from '~/lib/catalog'
const { freshnessLabel, statusCopy: t } = useSiteCopy()
const { formatNumber } = useSiteFormat()
defineProps<{ provider: Provider; report?: ProviderReport }>()
</script>
<template>
  <article :id="provider.slug" class="ct-card status-provider">
    <header>
      <PublishedLink :to="providerPath(provider)" class="status-brand"><ProviderLogo :provider="provider" /><h3>{{ provider.name }}</h3></PublishedLink>
      <p class="status-meta">{{ provider.family }}</p>
    </header>
    <section class="service-block">
      <h4>{{ t.access }}</h4>
      <StatusIndicator v-if="!report?.access.source.url" state="development" />
      <template v-else>
        <StatusIndicator :state="report.access.status" :freshness="report.access.source.freshness" />
        <p v-if="report.access.requestCount == null" class="status-meta">{{ t.noAccess }}</p>
        <dl class="status-facts">
          <div v-if="report.access.requestCount != null"><dt>{{ t.samples }}</dt><dd>{{ formatNumber(report.access.requestCount, 0) }}</dd></div>
          <div v-if="report.access.successRatePercent != null"><dt>{{ t.success }}</dt><dd>{{ formatNumber(report.access.successRatePercent) }}%</dd></div>
          <div v-if="report.access.averageTTFTMs != null"><dt>{{ t.ttft }}</dt><dd>{{ formatNumber(report.access.averageTTFTMs) }} ms</dd></div>
          <div v-if="report.access.averageLatencyMs != null"><dt>{{ t.latency }}</dt><dd>{{ formatNumber(report.access.averageLatencyMs) }} ms</dd></div>
          <div v-if="report.access.windowSeconds != null"><dt>{{ t.window }}</dt><dd>{{ formatNumber(report.access.windowSeconds, 0) }} {{ t.seconds }}</dd></div>
        </dl>
        <SourceTime :label="t.updated" :value="report.access.source.observedAt ?? report.access.source.lastSuccessfulFetchAt" />
      </template>
    </section>
    <section class="service-block">
      <h4>{{ t.official }}</h4>
      <StatusIndicator :state="report?.official.status" :freshness="report?.official.source.freshness" />
      <p v-if="report?.official.status === 'unknown' && report.official.source.freshness === 'fresh'" class="status-meta">{{ t.officialUnknown }}</p>
      <ul v-if="report?.official.components.length" class="status-components" :aria-label="t.services">
        <li v-for="c in report.official.components" :key="c.id"><span>{{ c.name }}</span><StatusIndicator :state="c.status" :freshness="(c.statusSource ?? report.official.source).freshness" /></li>
      </ul>
      <div v-if="report?.active.items.length" class="status-meta">
        <h5>{{ t.providerIncidents }}</h5>
        <ul>
          <li v-for="i in report.active.items" :key="i.id">
            <a v-if="i.url" class="ct-link" :href="i.url" rel="external noopener">{{ i.title }} ↗</a><span v-else>{{ i.title }}</span>
            <span v-if="(i.statusSource ?? report.active.source).freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</span>
          </li>
        </ul>
      </div>
      <SourceTime :label="t.lastFetched" :value="report?.official.source.lastSuccessfulFetchAt" />
      <SourceTime v-if="report?.official.source.observedAt" :label="t.updated" :value="report.official.source.observedAt" />
    </section>
    <a :href="provider.officialStatusUrl" class="ct-link" rel="external noopener">{{ t.officialLink }} ↗</a>
  </article>
</template>
