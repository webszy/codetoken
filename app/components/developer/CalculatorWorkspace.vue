<script setup lang="ts">
import { catalog, getProviders } from '~/lib/catalog'
import {
  calculatorSelection,
  displayCount,
  readTokenCount,
  type CalculatorMode,
  type TokenUnit,
} from '~/lib/calculator'
import {
  cacheKinds,
  estimateBudget,
  estimateUsage,
  publishedMixBudget,
  publishedMixCost,
  readAmount,
  savingsPercentage,
} from '~/lib/pricing'
import { basePath, pathLocale } from '../../../shared/locales'
import type { ProviderId } from '~/types/catalog'
import type { TokenKind, Usage } from '~/types/pricing'
const { calc, labels, scopeCopy, tokenLabels } = useSiteCopy()
const { formatNumber, formatUsd } = useSiteFormat()

const props = defineProps<{
  initialModelId?: string
  selection?: ReturnType<typeof calculatorSelection>
  preferExample?: boolean
}>()
const emit = defineEmits<{ providerChange: [provider: ProviderId | undefined] }>()
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const shareOrigin = useRequestURL().origin
const embeddedDraft = useState<{ path: string; query: Record<string, string> } | null>('embedded-calculator-draft', () => null)
const switchDraft = useState<{ path: string; query: Record<string, string> } | null>('calculator-switch-query', () => null)
const previous = !props.selection && embeddedDraft.value?.path === route.path ? embeddedDraft.value.query : undefined
const initial = props.selection ?? calculatorSelection(previous, props.initialModelId)
if (previous) embeddedDraft.value = null
const providerId = ref(initial.providerId)
const rowId = ref(initial.rowId)
const rows = computed(() => catalog.filter((r) => r.provider.id === providerId.value))
const entry = computed(() => rows.value.find((r) => r.id === rowId.value))
const models = computed(() => [...new Set(rows.value.map((r) => r.model))])
const modelId = computed({
  get: () => entry.value?.model.id ?? '',
  set: (id) => {
    rowId.value = rows.value.find((r) => r.model.id === id)?.id ?? ''
  },
})
const tiers = computed(() => rows.value.filter((r) => r.model.id === modelId.value))
const mode = ref<CalculatorMode>(
  !previous && props.preferExample && entry.value?.quote?.publishedMix ? 'published' : initial.mode,
)
const unit = ref<TokenUnit>(initial.unit)
const amounts = reactive({ ...initial.amounts })
const volume = ref(initial.volume)
const budget = ref(initial.budget)
const share = ref(initial.share)
const mix = computed(() => entry.value?.quote?.publishedMix)
const budgetBasis = ref<'uncached' | 'published'>(initial.budgetBasis)
const exampleBudget = computed(
  () => mode.value === 'budget' && budgetBasis.value === 'published' && !!mix.value,
)
const inputShare = computed(() => readAmount(share.value))
const fields = computed<TokenKind[]>(() => [
  'input',
  'output',
  ...cacheKinds.filter(
    (k) => entry.value?.rates.official[k] !== undefined || entry.value?.rates.effective[k] !== undefined,
  ),
])
const canCalculate = computed(
  () =>
    !!entry.value?.rates.linear &&
    [entry.value.rates.official, entry.value.rates.effective].some(
      (r) => r.input !== undefined && r.output !== undefined,
    ),
)
const mixText = computed(() =>
  mix.value
    ? t('calculator.mix', { input: formatNumber(mix.value.inputShare * 100), output: formatNumber((1 - mix.value.inputShare) * 100), cache: formatNumber(mix.value.cacheHitShare * 100), rate: formatNumber(mix.value.multiplier) })
    : '',
)
watch(
  providerId,
  () => {
    rowId.value = rows.value[0]?.id ?? ''
    emit('providerChange', providerId.value)
  },
  { flush: 'sync' },
)
watch(rowId, () => {
  budgetBasis.value = 'uncached'
  for (const kind of cacheKinds) amounts[kind] = '0'
  if (mode.value === 'published' && !mix.value) mode.value = 'usage'
}, { flush: 'sync' })
watch(
  unit,
  (next, previous) => {
    function convert(value: string) {
      const n = readTokenCount(value, previous)
      return n === null ? value : displayCount(n, next)
    }
    for (const k of fields.value) amounts[k] = convert(amounts[k])
    volume.value = convert(volume.value)
  },
  { flush: 'sync' },
)
const counts = computed(() => {
  const usage: Usage = { input: 0, output: 0 }
  for (const k of fields.value) {
    const n = readTokenCount(amounts[k], unit.value)
    if (n === null) return null
    usage[k] = n
  }
  return usage
})
const usage = computed(() =>
  entry.value && counts.value ? estimateUsage(entry.value.rates, counts.value) : null,
)
const capacity = computed(() => {
  const dollars = readAmount(budget.value)
  if (exampleBudget.value && entry.value?.quote && dollars !== null)
    return publishedMixBudget(entry.value.quote, dollars)
  return entry.value && dollars !== null && inputShare.value !== null
    ? estimateBudget(entry.value.rates, dollars, inputShare.value)
    : null
})
const published = computed(() => {
  const total = readTokenCount(volume.value, unit.value)
  return entry.value?.quote && total !== null ? publishedMixCost(entry.value.quote, total) : null
})
const finite = computed(() =>
  capacity.value?.effective?.kind === 'finite' ? capacity.value.effective : null,
)
const reference = computed(() =>
  capacity.value?.official?.kind === 'finite' ? capacity.value.official : null,
)
const percentage = computed(() => mode.value === 'published'
  ? savingsPercentage(published.value?.official, published.value?.savings) : usage.value?.percent)
const totals = computed(() =>
  mode.value === 'published'
    ? published.value
    : {
        official: usage.value?.official?.total,
        effective: usage.value?.effective?.total,
        savings: usage.value?.savings,
      },
)
const results = computed(() => {
  if (mode.value === 'budget') {
    const gateway = capacity.value?.effective
    const official = capacity.value?.official
    const result = [
      [
        exampleBudget.value ? calc.publishedTokens : calc.effectiveTokens,
        gateway?.kind === 'zero-rate' ? calc.zero : formatNumber(finite.value?.total, 0),
      ],
      [
        calc.officialTokens,
        official?.kind === 'zero-rate' ? calc.zero : formatNumber(reference.value?.total, 0),
      ],
    ]
    const selected = finite.value ?? reference.value
    const basis = finite.value ? labels.gateway : labels.official
    if (selected)
      result.push(
        [`${basis} · ${labels.inputTokens}`, formatNumber(selected.input, 0)],
        [`${basis} · ${labels.outputTokens}`, formatNumber(selected.output, 0)],
      )
    result.push([
      calc.advantage,
      capacity.value?.advantage != null ? `${formatNumber(capacity.value.advantage, 4)}×` : '—',
    ])
    if (!gateway && official) result.unshift(...result.splice(1, 1))
    return result
  }
  const result = [
    [mode.value === 'published' ? calc.fixedNote : labels.effectiveCost, formatUsd(totals.value?.effective)],
    [labels.officialCost, formatUsd(totals.value?.official)],
    [labels.estimatedSavings, formatUsd(totals.value?.savings)],
    [labels.savingsPercentage, percentage.value == null ? '—' : `${formatNumber(percentage.value)}%`],
  ]
  if (totals.value?.effective == null && totals.value?.official != null)
    result.unshift(...result.splice(1, 1))
  return result
})
const breakdown = computed(() =>
  (
    [
      [calc.inputCost, 'input'],
      [calc.outputCost, 'output'],
      [calc.cacheCost, 'cache'],
    ] as const
  ).map(([label, key]) => [
    label,
    formatUsd(usage.value?.official?.[key]),
    formatUsd(usage.value?.effective?.[key]),
  ]),
)
const maxCost = computed(() => Math.max(totals.value?.official ?? 0, totals.value?.effective ?? 0))
const compare = computed(() => {
  const pair = totals.value
  if (
    mode.value === 'budget' ||
    pair?.savings == null ||
    pair.official == null ||
    pair.effective == null ||
    maxCost.value <= 0
  )
    return []
  return [
    { label: labels.gateway, value: pair.effective },
    { label: labels.official, value: pair.official },
  ]
})
const hasResult = computed(() =>
  mode.value === 'published'
    ? !!published.value
    : mode.value === 'usage'
      ? !!(usage.value?.official || usage.value?.effective)
      : !!(capacity.value?.official || capacity.value?.effective),
)
const notice = computed(() => {
  if (entry.value?.rates.linear === false) return calc.nonlinear
  if (!canCalculate.value) return calc.unavailable
  if (!hasResult.value) return mode.value === 'budget' ? labels.budgetInvalid : labels.amountsInvalid
  if (
    mode.value === 'budget' &&
    (capacity.value?.effective?.kind === 'zero-rate' || capacity.value?.official?.kind === 'zero-rate')
  )
    return calc.freeNote
  if (mode.value !== 'published' && !exampleBudget.value && !entry.value?.rates.comparable)
    return calc.unknown
  if (mode.value === 'usage' && !usage.value?.effective) return calc.unknown
  return ''
})
const summary = computed(() => {
  const row = entry.value
  const basis =
    mode.value === 'published'
      ? `${volume.value} ${calc.units[unit.value]} · ${mixText.value}`
      : mode.value === 'usage'
        ? fields.value.map((k) => `${tokenLabels[k]} ${formatNumber(counts.value?.[k], 0)}`).join(', ')
        : `${formatUsd(readAmount(budget.value))} · ${exampleBudget.value ? mixText.value : `${t('calculator.inputBasis', { share: share.value })} · ${labels.budgetNote}`}`
  return [
    row ? `${row.provider.name} / ${row.model.name}` : '',
    row?.quote && scopeCopy[row.quote.scopeKey]?.note,
    basis,
    ...results.value.map(([label, value]) => `${label}: ${value}`),
    ...(mode.value === 'usage'
      ? breakdown.value.map(([label, off, ct]) => `${label} (${t('calculator.officialPair')}): ${off} / ${ct}`)
      : []),
    notice.value,
    labels.estimateNote,
  ]
    .filter(Boolean)
    .join('\n')
})
const query = computed(() => {
  const result: Record<string, string> = { mode: mode.value, unit: unit.value, budget: budget.value, share: share.value, volume: volume.value, basis: budgetBasis.value, ...amounts }
  if (providerId.value) result.provider = providerId.value
  if (entry.value) result.model = entry.value.model.slug
  if (entry.value?.quote) result.tier = entry.value.quote.scopeKey
  return result
})
const shareUrl = computed(() => {
  const url = new URL(localePath('/calculator'), shareOrigin)
  url.search = new URLSearchParams(query.value).toString()
  return url.href
})
watch(query, value => {
  if (props.selection) switchDraft.value = { path: route.path, query: value }
}, { flush: 'sync' })
onBeforeRouteLeave((to, from) => {
  if (!props.selection && basePath(to.path) === basePath(from.path) && pathLocale(to.path) !== pathLocale(from.path))
    embeddedDraft.value = { path: to.path, query: query.value }
})
onBeforeUnmount(() => { if (switchDraft.value?.path === route.path) switchDraft.value = null })
function reset() {
  const defaults = calculatorSelection({}, props.initialModelId)
  providerId.value = defaults.providerId
  rowId.value = defaults.rowId
  mode.value = props.preferExample && entry.value?.quote?.publishedMix ? 'published' : defaults.mode
  unit.value = defaults.unit
  Object.assign(amounts, defaults.amounts)
  volume.value = defaults.volume
  budget.value = defaults.budget
  share.value = defaults.share
  budgetBasis.value = defaults.budgetBasis
}
function input(event: Event) {
  return (event.target as HTMLInputElement).value
}
</script>

<template>
  <div class="ct-card calc-workspace">
    <div class="calc-controls">
      <div class="ct-tabs" role="group" :aria-label="labels.mode">
        <button type="button" :aria-pressed="mode === 'usage'" @click="mode = 'usage'">
          {{ labels.usageMode }}
        </button>
        <button type="button" :aria-pressed="mode === 'budget'" @click="mode = 'budget'">
          {{ labels.budgetMode }}
        </button>
        <button v-if="mix" type="button" :aria-pressed="mode === 'published'" @click="mode = 'published'">
          {{ calc.fixed }}
        </button>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="ct-field">
          {{ labels.provider }}
          <select v-model="providerId" class="ct-control">
            <option v-for="p in getProviders()" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </label>
        <label class="ct-field">
          {{ labels.model }}
          <select v-model="modelId" class="ct-control" :disabled="!models.length">
            <option v-if="!models.length" value="">{{ labels.modelPending }}</option>
            <option v-for="m in models" :key="m.id" :value="m.id">{{ m.name }}</option>
          </select>
        </label>
        <label v-if="tiers.length > 1" class="ct-field">
          {{ calc.scope }}
          <select v-model="rowId" class="ct-control">
            <option v-for="r in tiers" :key="r.id" :value="r.id">
              {{ r.quote && scopeCopy[r.quote.scopeKey]?.label }}
            </option>
          </select>
        </label>
        <label v-if="mode !== 'budget'" class="ct-field">
          {{ calc.unit }}
          <select v-model="unit" class="ct-control">
            <option v-for="(label, key) in calc.units" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
      </div>
      <fieldset :disabled="!canCalculate" class="grid gap-4 sm:grid-cols-2">
        <legend class="sr-only">
          {{ mode === 'usage' ? labels.usageMode : mode === 'published' ? calc.fixed : labels.budgetMode }}
        </legend>
        <label v-if="mode === 'published'" class="ct-field">
          {{ calc.total }}
          <input
            class="ct-control"
            type="number"
            min="0"
            step="any"
            :value="volume"
            :aria-invalid="readTokenCount(volume, unit) === null"
            @input="volume = input($event)"
          >
        </label>
        <template v-else-if="mode === 'usage'">
          <label v-for="k in fields" :key="k" class="ct-field">
            {{ tokenLabels[k] }} {{ labels.tokens }}
            <input
              class="ct-control"
              type="number"
              min="0"
              step="any"
              :value="amounts[k]"
              :aria-invalid="readTokenCount(amounts[k], unit) === null"
              @input="amounts[k] = input($event)"
            >
          </label>
        </template>
        <template v-else>
          <label v-if="mix" class="ct-field sm:col-span-2">
            {{ calc.budgetBasis }}
            <select v-model="budgetBasis" class="ct-control">
              <option value="uncached">{{ calc.uncachedBasis }}</option>
              <option value="published">{{ calc.fixed }}</option>
            </select>
          </label>
          <label class="ct-field">
            {{ labels.budget }}
            <input
              class="ct-control"
              type="number"
              min="0"
              step="any"
              :value="budget"
              :aria-invalid="readAmount(budget) === null"
              @input="budget = input($event)"
            >
          </label>
          <label v-if="!exampleBudget" class="ct-field">
            {{ labels.inputShare }}
            <input
              class="ct-control"
              type="number"
              min="0"
              max="100"
              step="any"
              :value="share"
              :aria-invalid="inputShare === null || inputShare > 100"
              @input="share = input($event)"
            >
          </label>
          <div class="preset-budgets" role="group" :aria-label="calc.budgets">
            <button
              v-for="n in [5, 20, 100]"
              :key="n"
              type="button"
              :aria-pressed="readAmount(budget) === n"
              @click="budget = String(n)"
            >
              ${{ n }}
            </button>
          </div>
          <span v-if="!exampleBudget" class="ct-muted text-sm">
            {{ labels.outputShare }} ·
            {{ inputShare !== null && inputShare <= 100 ? `${formatNumber(100 - inputShare)}%` : '—' }}
          </span>
        </template>
      </fieldset>
      <p class="ct-muted text-sm">
        <template v-if="(mode === 'published' || exampleBudget) && mix">
          {{ mixText }}
          <a class="ct-link" :href="mix.sourceUrl">{{ $t('pricing.assumptions') }}</a>
        </template>
        <template v-else>{{ mode === 'usage' ? labels.inputNote : labels.budgetNote }}</template>
      </p>
      <p v-if="entry?.quote" class="ct-muted text-sm">{{ scopeCopy[entry.quote.scopeKey]?.note }}</p>
    </div>
    <div class="calc-result">
      <div aria-live="polite" aria-atomic="true">
        <dl class="calc-totals">
          <div v-for="([label, value], i) in results" :key="label" :class="{ 'result-main': i === 0 }">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <p v-if="notice" class="mt-4 text-sm text-sky">{{ notice }}</p>
      </div>
      <div v-if="compare.length" class="cost-bars">
        <h3>{{ calc.compare }}</h3>
        <div v-for="bar in compare" :key="bar.label">
          <span>{{ bar.label }} · {{ formatUsd(bar.value) }}</span>
          <i aria-hidden="true" :style="{ width: `${(bar.value / maxCost) * 100}%` }" />
        </div>
      </div>
      <table v-if="mode === 'usage' && hasResult" class="calc-breakdown">
        <caption>
          {{ calc.breakdown }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.category }}</th>
            <th scope="col">{{ labels.official }}</th>
            <th scope="col">{{ labels.gateway }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[label, off, ct] in breakdown" :key="label">
            <th scope="row">{{ label }}</th>
            <td>{{ off }}</td>
            <td>{{ ct }}</td>
          </tr>
        </tbody>
      </table>
      <p class="ct-muted text-xs">{{ labels.estimateNote }}</p>
      <CopyButton :label="calc.copy" :caption="calc.copy" :text="summary" :disabled="!hasResult" />
      <div class="resource-links">
        <CopyButton :label="$t('calculator.share')" :caption="$t('calculator.share')" :text="shareUrl" :disabled="!hasResult" />
        <button type="button" class="ct-link text-sm" @click="reset">{{ $t('calculator.reset') }}</button>
      </div>
    </div>
  </div>
</template>
