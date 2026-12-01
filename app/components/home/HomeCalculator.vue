<script setup lang="ts">
import { getModels } from '~/lib/catalog'
const { calc, home } = useSiteCopy()
const props = defineProps<{ initialModelId?: string; embedded?: boolean }>()
const model = computed(() => getModels().find((m) => m.id === props.initialModelId))
</script>
<template>
  <section
    id="calculator"
    aria-labelledby="calculator-title"
    :class="embedded ? 'catalog-section' : 'ct-section ct-glow overflow-hidden'"
  >
    <div :class="embedded ? 'grid gap-6' : 'ct-container ct-stack relative'">
      <h2 v-if="embedded" id="calculator-title">{{ $t('calculator.shortTitle') }}</h2>
      <SectionHeading v-else id="calculator-title" :copy="home.calculator" center />
      <CalculatorWorkspace :initial-model-id="initialModelId" :prefer-example="!initialModelId" />
      <PublishedLink :to="model ? `/calculator?model=${model.slug}` : '/calculator'" class="ct-link">
        {{ calc.scopeLink }} →
      </PublishedLink>
    </div>
  </section>
</template>
