<script setup lang="ts">
const { homeSeo } = useSiteCopy()
const { homeCrumb } = useNavigationCrumbs()

useHomeMotion()

const crumbs = [homeCrumb]
usePageSeo(homeSeo, crumbs)
</script>

<template>
  <main id="main" class="flex-1">
    <PageBreadcrumb :items="crumbs" class="sr-only" />
    <HomeHero />
    <HomeClients />
    <HomeMission />
    <HomeFeatures />
    <HomeSolutions />
    <HomeProcess />
    <HomeEcosystem />
    <HomeCalculator />
    <HomePricing />
    <HomeResults />
    <HomeFaq />
    <HomeContact />
  </main>
</template>
