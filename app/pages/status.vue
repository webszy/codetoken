<script setup lang="ts">
import { providers } from '~/data/providers'
import { statusPolicy } from '../../shared/status'
const gatewayEnabled = statusPolicy.gateway.enabled
const { freshnessLabel, gatewayTitle, statusCopy: t, statusSeo } = useSiteCopy()
const { homeCrumb } = useNavigationCrumbs()
const crumbs = [homeCrumb, { name: t.crumb, path: '/status' }]
usePageSeo(statusSeo, crumbs)
const { data, failed, loading, visible, refresh } = useServiceStatus(true)
const gateway = computed(() => data.value?.gateway)
const state = computed(() => gateway.value?.status ?? 'unknown')
const impairedAccess = computed(() => data.value?.providers.some(p => ['degraded', 'partial-outage', 'major-outage'].includes(p.access.status)))
</script>
<template>
  <main id="main" class="catalog-page status-page">
    <div class="ct-container">
      <PageHero :crumbs="crumbs" :title="t.title" :description="t.description" />
      <section class="ct-card status-hero">
        <div class="status-hero-body">
          <template v-if="gatewayEnabled">
            <h2><StatusIndicator :state="state" :label="gatewayTitle[state]" :freshness="gateway?.source.freshness" /></h2>
            <p class="ct-body">{{ state === 'unknown' ? t.gatewayUnknown : t.gatewayKnown }}</p>
            <SourceTime :label="t.updated" :value="gateway?.source.observedAt" />
          </template>
          <h2 v-else>{{ t.overview }}</h2>
          <div class="status-caption"><span>{{ t.trends }}</span><StatusIndicator state="development" /></div>
          <p v-if="impairedAccess" class="status-meta">{{ t.accessWarning }}</p>
        </div>
        <div class="refresh-panel">
          <button type="button" class="status-button" :disabled="loading" @click="refresh">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/></svg>
            {{ loading ? t.refreshing : t.refresh }}
          </button>
          <span class="auto-refresh">{{ visible ? t.auto : t.paused }}</span>
          <SourceTime :label="t.lastChecked" :value="data?.generatedAt" />
        </div>
        <p v-if="failed" role="status" class="status-meta">{{ t.refreshFailed }}</p>
      </section>
      <GatewayMetrics v-if="gatewayEnabled" :gateway="gateway" />
      <section class="catalog-section"><h2>{{ t.providers }}</h2>
        <div class="catalog-grid"><ProviderStatusCard v-for="p in providers" :key="p.id" :provider="p" :report="data?.providers.find(r => r.providerId === p.id)" /></div>
      </section>
      <AvailabilityHistory :reports="data?.providers ?? []" />
      <StatusIncidents :summary="data" />
      <StatusIncidents :summary="data" history />
      <section class="catalog-section">
        <h2>{{ t.information }}</h2>
        <dl class="billing-grid">
          <div v-if="gatewayEnabled"><dt>{{ t.gatewaySource }}</dt><dd>{{ t.gatewayNote }}</dd></div>
          <div><dt>{{ t.access }}</dt><dd>{{ t.accessNote }}</dd></div>
          <div><dt>{{ t.official }}</dt><dd>{{ t.officialNote }} {{ t.coverageNote }}</dd></div>
          <div><dt>{{ freshnessLabel.fresh }} / {{ freshnessLabel.stale }}</dt><dd>{{ t.cacheNote }}</dd></div>
        </dl>
        <div class="price-sources">
          <a v-if="gatewayEnabled && gateway?.source.url" class="ct-link" :href="gateway.source.url" rel="external noopener">{{ t.gatewaySource }} ↗</a>
          <a v-for="p in providers" :key="p.id" class="ct-link" :href="p.officialStatusUrl" rel="external noopener">{{ p.name }} · {{ t.official }} ↗</a>
        </div>
      </section>
    </div>
  </main>
</template>
