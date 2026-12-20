<script setup lang="ts">
import { providers } from '~/data/providers'
const { statusCopy: t } = useSiteCopy()
const { data } = useServiceStatus()
</script>
<template>
  <section id="status" aria-labelledby="status-title" class="ct-section ct-glow overflow-hidden">
    <div class="ct-container ct-stack relative">
      <SectionHeading id="status-title" :copy="t.homepage" center />
      <div class="ct-card home-status reveal">
        <dl>
          <div><dt>{{ t.access }}</dt><dd><StatusIndicator state="development" /></dd></div>
          <div v-for="p in providers" :key="p.id">
            <dt>{{ p.name }} {{ t.official }}</dt>
            <dd><StatusIndicator :state="data?.providers.find(r => r.providerId === p.id)?.official.status" :freshness="data?.providers.find(r => r.providerId === p.id)?.official.source.freshness" /></dd>
          </div>
        </dl>
        <PublishedLink to="/status" class="ct-link">{{ t.systemLink }} →</PublishedLink>
      </div>
    </div>
  </section>
</template>
