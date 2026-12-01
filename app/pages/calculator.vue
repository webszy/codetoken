<script setup lang="ts">
import { getModels } from '~/lib/catalog'
import { calculatorSelection } from '~/lib/calculator'
const { calc, developerPages } = useSiteCopy()
const { homeCrumb } = useNavigationCrumbs()
const route = useRoute()
const { t } = useI18n()
const crumbs = [homeCrumb, { name: t('nav.calculator'), path: '/calculator' }]
const initial = computed(() => calculatorSelection(route.query))
const selectedProvider = ref(initial.value.providerId)
watch(initial, (selection) => {
  selectedProvider.value = selection.providerId
})
const related = computed(() => getModels().filter((m) => m.providerId === selectedProvider.value))
const selectionKey = computed(() => JSON.stringify(initial.value))
const description = t('calculator.intro')
usePageSeo(developerPages.calculator, crumbs)
</script>
<template>
  <main id="main" class="catalog-page">
    <div class="ct-container">
      <PageHero
        :crumbs="crumbs"
        :eyebrow="$t('calculator.tools')"
        :title="$t('calculator.title')"
        :description="description"
      />
      <section id="calculator" :aria-label="$t('calculator.shortTitle')">
        <CalculatorWorkspace
          :key="selectionKey"
          :selection="initial"
          @provider-change="selectedProvider = $event"
        />
      </section>
      <section class="catalog-section">
        <h2>{{ $t('calculator.method') }}</h2>
        <dl class="billing-grid">
          <div>
            <dt>{{ $t('calculator.volume') }}</dt>
            <dd>
              {{ $t('calculator.volumeNote') }}
            </dd>
          </div>
          <div>
            <dt>{{ $t('calculator.cache') }}</dt>
            <dd>
              {{ $t('calculator.cacheNote') }}
            </dd>
          </div>
          <div>
            <dt>{{ $t('calculator.rates') }}</dt>
            <dd>
              {{ $t('calculator.ratesNote') }}
            </dd>
          </div>
          <div>
            <dt>{{ $t('calculator.assumptions') }}</dt>
            <dd>
              {{ $t('calculator.budgetNote') }}
            </dd>
          </div>
        </dl>
        <div class="resource-links">
          <PublishedLink to="/docs/billing/token-usage">{{ $t('calculator.counting') }}</PublishedLink>
          <PublishedLink to="/pricing">{{ $t('calculator.viewTiers') }}</PublishedLink>
        </div>
      </section>
      <section v-if="related.length" class="catalog-section">
        <h2>{{ $t('catalog.relatedModels') }}</h2>
        <div class="catalog-grid"><ModelCard v-for="m in related" :key="m.id" :model="m" /></div>
      </section>
      <CatalogFaq :title="$t('calculator.questions')" :items="[...calc.faq]" />
      <div class="catalog-actions"><ActionLink /></div>
    </div>
  </main>
</template>
