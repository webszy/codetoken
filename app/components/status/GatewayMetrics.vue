<script setup lang="ts">
import type { StatusSummary } from '~/types/status'
const { metricCopy, statusCopy: t, freshnessLabel } = useSiteCopy()
const { formatNumber } = useSiteFormat()
const props = defineProps<{ gateway?: StatusSummary['gateway'] }>()
const groups = computed(() => {
  const metrics = props.gateway?.metrics ?? []
  const details = new Set(['cpu', 'memory', 'loadFirst', 'loadSecond', 'loadThird', 'upstreamScore'])
  return [metrics.filter(m => !details.has(m.id)), metrics.filter(m => details.has(m.id))]
})
</script>
<template>
  <section class="catalog-section">
    <h2>{{ t.performance }}</h2>
    <div class="status-caption">
      <span>{{ t.gatewaySource }}</span>
      <SourceTime :label="t.sampleTime" :value="gateway?.source.observedAt" />
      <span v-if="gateway?.source.freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</span>
    </div>
    <p v-if="!gateway?.metrics.length" class="catalog-empty">{{ t.noMetrics }}</p>
    <template v-for="(metrics, idx) in groups" :key="idx">
      <component :is="idx ? 'details' : 'div'" v-if="metrics.length" class="metric-group">
      <summary v-if="idx">{{ t.metricDetails }}</summary>
      <dl class="metric-grid">
        <div v-for="m in metrics" :key="m.id" class="ct-card metric-cell">
          <dt>{{ metricCopy[m.id].label }}</dt>
          <dd><template v-if="m.value !== null"><RollNumber :text="`${m.rounded ? '≈' : ''}${formatNumber(m.value)}`" /><small>{{ metricCopy[m.id].unit }}</small></template>
            <span v-else class="metric-empty" :title="t.sampleMissing">{{ t.noData }}</span>
          </dd>
          <dd class="metric-window">{{ metricCopy[m.id].window }}</dd>
        </div>
      </dl>
      </component>
    </template>
  </section>
</template>
