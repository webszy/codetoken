<script setup lang="ts">
import { site } from '~/data/site'

useHomeMotion()

useSeoMeta({
  title: site.name,
  description: site.description,
  robots: 'noindex, nofollow',
  ogTitle: site.name,
  ogDescription: site.description,
  ogType: 'website',
  ogSiteName: site.name,
  ogUrl: site.url,
  twitterCard: 'summary_large_image',
  twitterTitle: site.name,
  twitterDescription: site.description,
})
</script>

<template>
  <main id="main" class="flex-1">
    <HomeHero />
    <HomeClients />
    <HomeMission />
    <HomeFeatures />
    <HomeSolutions />
    <HomeProcess />
    <HomeEcosystem />
    <HomeResults />
    <HomePricing />
    <HomeFaq />
  </main>
  <HomeContact />
</template>
