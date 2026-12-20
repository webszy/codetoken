<script setup lang="ts">
import type { Freshness, ServiceStatus } from '~/types/status'
const { freshnessLabel, stateLabel, statusCopy: t } = useSiteCopy()
type DisplayState = ServiceStatus | 'development'
const props = withDefaults(defineProps<{ state?: DisplayState; freshness?: Freshness; label?: string }>(), { state: 'unknown', freshness: undefined, label: undefined })
const paths: Record<DisplayState, string> = {
  development: 'M12 6v6l4 2',
  operational: 'm6 12 4 4 8-8', degraded: 'M12 6v7m0 4h.01',
  'partial-outage': 'M5 16l5-8 4 6 5-8', 'major-outage': 'm8 8 8 8M16 8l-8 8',
  maintenance: 'M7 17l6-6m0 0a4 4 0 0 1 5-5l-2 2 1 2 2-1a4 4 0 0 1-6 2Z',
  unknown: 'M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',
}
</script>

<template>
  <span class="service-indicator" :data-state="props.state">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" opacity=".5"/><path :d="paths[state]"/>
    </svg>
    <span>{{ label ?? (state === 'development' ? t.inDevelopment : stateLabel[state]) }}</span>
    <small v-if="freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</small>
  </span>
</template>
