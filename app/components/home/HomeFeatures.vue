<script setup lang="ts">
import { homeFeatures } from '~/data/home'
import { site } from '~/data/site'
import { getIndexableIntegrations } from '~/lib/developer-directory'
const { home } = useSiteCopy()
const features = homeFeatures.map(item => ({ ...home.featureCards[item.id], ...item }))
const integrations = getIndexableIntegrations()
</script>

<template>
  <section id="features" aria-labelledby="features-title" class="ct-section ct-glow overflow-hidden">
    <div class="ct-container ct-stack relative">
      <div class="border-b border-white/10 pb-10">
        <SectionHeading id="features-title" :copy="home.features" />
      </div>
      <div class="bento">
        <article v-for="item in features" :key="item.id" class="ct-card feature reveal group">
          <div v-if="item.id === 'access'" class="feature-art terminal" aria-hidden="true">
            <div class="term-dots">
              <i />
              <i />
              <i />
            </div>
            <code>
              endpoint
              <b>=</b>
              <span>{{ site.gatewayOrigin }}</span>
              <br >
              api_key
              <b>=</b>
              YOUR_API_KEY
              <span class="animate-caret">▍</span>
            </code>
          </div>
          <div v-else-if="item.id === 'integration'" class="feature-art tool-art" aria-hidden="true">
            <span v-for="tool in integrations" :key="tool.id">
              <img :src="tool.logo" alt="" class="ct-brand" >
            </span>
          </div>
          <div v-else class="feature-icon" aria-hidden="true">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path v-if="item.id === 'cost'" d="M5 7l9 9 5-4 8 11m0-8v8h-8" />
              <path v-else-if="item.id === 'billing'" d="M5 9h22v16H5z M5 12V8l17-4v5m5 6h-7v5h7" />
              <path v-else-if="item.id === 'pricing'" d="M7 5h18v23l-4-3-5 3-5-3-4 3z M11 11h10m-10 5h8" />
              <path v-else d="M3 19h7l4-11 5 16 3-8h7" />
            </svg>
          </div>
          <div>
            <h3 class="ct-subtitle">{{ item.title }}</h3>
            <p class="ct-body mt-2">{{ item.description }}</p>
          </div>
          <PublishedLink v-if="'href' in item" :to="item.href.startsWith('#') ? { path: $route.path, hash: item.href } : item.href" class="feature-link" :aria-label="item.title">↗</PublishedLink>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bento {
  display: grid;
  gap: 9px;
  grid-template-columns: repeat(12, minmax(0, 1fr));
}
.feature {
  grid-column: span 5;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 30px;
  padding: clamp(24px, 3.5vw, 42px);
  background: linear-gradient(140deg, #121a2e88, #0b1020bd);
  transition:
    translate 0.5s var(--ease-smooth),
    box-shadow 0.5s;
}
.feature:nth-child(4n + 1),
.feature:nth-child(4n) {
  grid-column: span 7;
}
.feature:hover {
  translate: 0 -4px;
  box-shadow: var(--shadow-lift);
}
.feature .ct-body {
  font-size: 15px;
}
.feature-art {
  min-height: 95px;
  width: 100%;
  display: flex;
  justify-content: center;
  flex-direction: column;
}
.terminal {
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #05060b99;
  padding: 15px;
  font: clamp(10px, 1.2vw, 14px)/1.65 var(--font-app-mono);
  overflow-wrap: anywhere;
}
.terminal span,
.terminal b {
  color: var(--sky);
}
.term-dots {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}
.term-dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--muted-foreground);
}
.feature-icon,
.tool-art span {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: var(--gradient-cta);
  box-shadow: var(--shadow-glow);
}
.feature-icon svg {
  width: 29px;
  height: 29px;
}
.tool-art {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-inline: 8px;
}
.tool-art span {
  rotate: -7deg;
  margin-left: -5px;
  border: 1px solid var(--line);
  background: var(--surface-raised);
}
.tool-art span:nth-child(2) {
  rotate: 6deg;
  translate: 0 -7px;
}
.feature-link {
  position: absolute;
  top: 22px;
  right: 22px;
  color: var(--sky);
  font-size: 20px;
}
@media (max-width: 700px) {
  .feature,
  .feature:nth-child(n) {
    grid-column: 1/-1;
  }
}
</style>
