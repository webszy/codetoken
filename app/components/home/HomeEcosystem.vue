<script setup lang="ts">
import { integrations } from '~/data/integrations'
import { hasSetupGuide, integrationPath } from '~/lib/developer-directory'
const { home, toolStatuses } = useSiteCopy()
const { localizeTool } = useDeveloperDirectory()
const featured = integrations.filter(t => t.category !== 'sdk').map(localizeTool)
</script>

<template>
  <section id="integrations" aria-labelledby="integrations-title" class="ct-section ct-glow overflow-hidden">
    <div class="ct-container ct-stack relative">
      <SectionHeading id="integrations-title" :copy="home.integrations" />
      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        <article
          v-for="item in featured"
          :key="item.id"
          class="ct-card reveal glass-dark hairline flex flex-col overflow-hidden p-2 transition-[translate,box-shadow] duration-500 ease-smooth hover:-translate-y-1.5 hover:shadow-lift"
        >
          <div aria-hidden="true" class="tool-window">
            <div class="tool-orbit" />
            <div class="tool-mark"><img :src="item.logo" alt="" class="ct-brand" ></div>
          </div>
          <div class="flex flex-1 flex-col items-start gap-3 p-5 md:p-6">
            <p v-if="item.compatibility" class="ct-kicker">{{ item.compatibility }}</p>
            <h3 class="ct-subtitle">{{ item.name }}</h3>
            <p v-if="item.description" class="ct-body mb-2">{{ item.description }}</p>
            <PublishedLink v-if="hasSetupGuide(item)" :to="integrationPath(item)" class="ct-link mt-auto">{{ $t('guides.viewGuide') }}</PublishedLink>
            <span v-else class="ct-muted mt-auto text-sm">{{ toolStatuses[item.status] }} {{ $t('guides.pendingShort') }}</span>
          </div>
        </article>
      </div>
      <PublishedLink to="/integrations" class="ct-link">{{ $t('guides.browseAll') }}</PublishedLink>
    </div>
  </section>
</template>

<style scoped>
.tool-window {
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  height: clamp(130px, 17vw, 210px);
  border-radius: 25px;
  background: radial-gradient(ellipse at 50% 90%, #24468e99, transparent 65%), var(--surface);
}
.tool-orbit,
.tool-orbit::before,
.tool-orbit::after {
  position: absolute;
  width: 200px;
  height: 80px;
  border: 1px solid #8fb0ff38;
  border-radius: 50%;
}
.tool-orbit {
  transform: rotate(-19deg);
}
.tool-orbit::before,
.tool-orbit::after {
  content: '';
  inset: -1px;
  transform: rotate(60deg);
}
.tool-orbit::after {
  transform: rotate(-60deg);
}
.tool-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 70px;
  height: 70px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface-raised);
  box-shadow: var(--shadow-glow);
  animation: float-y 6s ease-in-out infinite;
}
.tool-mark img {
  width: 35px;
  height: 35px;
}
article:nth-child(2) .tool-mark {
  animation-delay: -2s;
}
article:nth-child(3) .tool-mark {
  animation-delay: -4s;
}
</style>
