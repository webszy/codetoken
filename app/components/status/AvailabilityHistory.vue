<script setup lang="ts">
import { historyDays } from '~/lib/status'
import type { ProviderReport } from '~/types/status'
const { freshnessLabel, stateLabel, statusCopy: t } = useSiteCopy()
const { formatNumber, formatDate, statusTime } = useSiteFormat()
const props = defineProps<{ reports: ProviderReport[] }>()
const records = computed(() => props.reports.flatMap(p => p.availability?.data ? [{ id: p.providerId, range: p.availability.data, source: p.availability.source }] : []))
const selected = ref<Record<string, number>>({})
function describe(day: ReturnType<typeof historyDays>[number]) {
  return `${formatDate(day.date)} UTC · ${day.status ? stateLabel[day.status] : t.noData}`
}
function move(event: KeyboardEvent, index: number) {
  const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: 29 }
  if (!Object.hasOwn(keys, event.key)) return
  event.preventDefault()
  const group = (event.currentTarget as HTMLElement).parentElement!
  group.querySelectorAll('button')[Math.min(group.children.length - 1, Math.max(0, keys[event.key]!))]?.focus()
}
</script>
<template>
  <section class="catalog-section">
    <h2>{{ t.availability }}</h2>
    <div class="catalog-empty"><h3>{{ t.gateway }} · {{ t.noAvailability }}</h3><p>{{ t.gatewayHistory }}</p></div>
    <article v-for="{ id, range, source } in records" :key="id" class="ct-card status-history-card">
      <h3 class="status-subhead">{{ t.officialHistory }}</h3>
      <p class="status-meta">{{ t.historyScope }}</p>
      <p class="status-caption">{{ statusTime(range.from) }} – {{ statusTime(range.to) }} <span v-if="source.freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</span></p>
      <div v-for="c in range.components" :key="c.id" class="history-series">
        <div class="card-top"><h4>{{ c.name }}</h4><span v-if="c.availabilityPercent !== null" class="history-percent">{{ formatNumber(c.availabilityPercent) }}%</span></div>
        <div class="history-bar" :aria-label="c.name" role="group">
          <button
            v-for="(day, i) in historyDays(range, c)" :key="day.date" type="button" :data-state="day.status ?? 'unknown'"
            :aria-label="describe(day)" :title="describe(day)" :tabindex="i === (selected[c.id] ?? 0) ? 0 : -1"
            @focus="selected[c.id] = i" @pointerenter="selected[c.id] = i" @click="selected[c.id] = i" @keydown="move($event, i)"
          />
        </div>
        <p class="history-tooltip">{{ describe(historyDays(range, c)[selected[c.id] ?? 0]!) }}</p>
      </div>
    </article>
  </section>
</template>
