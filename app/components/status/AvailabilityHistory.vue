<script setup lang="ts">
import { historyDays, selectedHistoryDay } from '~/lib/status'
import type { ProviderReport } from '~/types/status'
const { freshnessLabel, stateLabel, statusCopy: t } = useSiteCopy()
const { formatNumber, formatDate, statusTime } = useSiteFormat()
const props = defineProps<{ reports: ProviderReport[] }>()
const selectedDates = ref<Record<string, string>>({})
const records = computed(() => props.reports.flatMap(provider => {
  const history = provider.availability
  if (!history?.data) return []
  const range = history.data
  const series = range.components.map(component => {
    const days = historyDays(range, component)
    return { ...component, days, selectedDay: selectedHistoryDay(days, selectedDates.value[component.id]) }
  })
  return [{ id: provider.providerId, range, source: history.source, series }]
}))
function describe(day: ReturnType<typeof historyDays>[number]) {
  return `${formatDate(day.date)} UTC · ${day.status ? stateLabel[day.status] : t.noData}`
}
function move(event: KeyboardEvent, index: number) {
  const buttons = (event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')
  const last = buttons.length - 1
  const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last }
  if (!Object.hasOwn(keys, event.key)) return
  event.preventDefault()
  buttons[Math.min(last, Math.max(0, keys[event.key]!))]?.focus()
}
</script>
<template>
  <section class="catalog-section">
    <h2>{{ t.availability }}</h2>
    <div class="catalog-empty"><h3>{{ t.gateway }} · {{ t.noAvailability }}</h3><p>{{ t.gatewayHistory }}</p></div>
    <article v-for="{ id, range, source, series } in records" :key="id" class="ct-card status-history-card">
      <h3 class="status-subhead">{{ t.officialHistory }}</h3>
      <p class="status-meta">{{ t.historyScope }}</p>
      <p class="status-caption">{{ statusTime(range.from) }} – {{ statusTime(range.to) }} <span v-if="source.freshness === 'stale'" class="stale-label">{{ freshnessLabel.stale }}</span></p>
      <div v-for="c in series" :key="c.id" class="history-series">
        <div class="card-top"><h4>{{ c.name }}</h4><span v-if="c.availabilityPercent !== null" class="history-percent">{{ formatNumber(c.availabilityPercent) }}%</span></div>
        <div class="history-bar" :aria-label="c.name" role="group">
          <button
            v-for="(day, i) in c.days" :key="day.date" type="button" :data-state="day.status ?? 'unknown'"
            :aria-label="describe(day)" :title="describe(day)" :tabindex="day.date === c.selectedDay?.date ? 0 : -1"
            @focus="selectedDates[c.id] = day.date" @pointerenter="selectedDates[c.id] = day.date" @click="selectedDates[c.id] = day.date" @keydown="move($event, i)"
          />
        </div>
        <p class="history-tooltip">{{ c.selectedDay ? describe(c.selectedDay) : t.noData }}</p>
      </div>
    </article>
  </section>
</template>
