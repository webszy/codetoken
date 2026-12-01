<script setup lang="ts">
import { quickStartSteps } from '~/data/home'
import { site } from '~/data/site'
const { home, labels } = useSiteCopy()
const steps = quickStartSteps.map(step => ({ ...step, ...home.steps[step.id] }))
const active = ref(0)
const progress = ref(0)
const section = ref<HTMLElement>()
const mounted = ref(false)
let desktop: MediaQueryList
let frame = 0
const bars = 32
function sync() {
  frame = 0
  const el = section.value
  if (!el || !desktop.matches) return
  const distance = el.offsetHeight - window.innerHeight
  progress.value = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / Math.max(1, distance)))
  active.value = Math.min(steps.length - 1, Math.floor(progress.value * steps.length))
}
function schedule() {
  if (!frame) frame = window.requestAnimationFrame(sync)
}
function selectStep(i: number) {
  const el = section.value
  if (!el) return
  if (desktop.matches) {
    const top = window.scrollY + el.getBoundingClientRect().top
    window.scrollTo({
      top: top + ((el.offsetHeight - window.innerHeight) * (i + 0.25)) / steps.length,
      behavior: 'instant',
    })
  }
  active.value = i
  progress.value = i / Math.max(1, steps.length - 1)
}
function barHeight(i: number) {
  return `${8 + 22 * Math.exp(-((i - 1 - progress.value * (bars - 1)) ** 2) / 18)}px`
}
onMounted(() => {
  mounted.value = true
  desktop = window.matchMedia(
    '(min-width:1024px) and (min-height:680px) and (prefers-reduced-motion:no-preference)',
  )
  sync()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  window.cancelAnimationFrame(frame)
})
</script>

<template>
  <section id="quick-start" ref="section" aria-labelledby="start-title" class="ct-section process">
    <div class="ct-container process-inner">
      <SectionHeading id="start-title" :copy="home.start" />
      <div class="reveal my-7 flex items-end gap-4" aria-hidden="true">
        <span class="font-mono text-sm text-sky">
          {{ String(active + 1).padStart(2, '0') }} / {{ String(steps.length).padStart(2, '0') }}
        </span>
        <div class="flex h-8 items-end gap-[3px]">
          <span
            v-for="i in bars"
            :key="i"
            class="w-[3px] rounded-sm"
            :class="i <= progress * bars + 2 ? 'bg-electric' : 'bg-white/20'"
            :style="{ height: barHeight(i) }"
          />
        </div>
      </div>
      <div class="grid items-center gap-8 lg:grid-cols-2 xl:gap-24">
        <ol class="grid gap-2 border-l border-white/15 pl-5">
          <li
            v-for="(step, i) in steps"
            :key="step.id"
            :aria-current="i === active ? 'step' : undefined"
            class="py-1"
          >
            <h3>
              <button
                type="button"
                class="ct-subtitle cursor-pointer text-left transition-colors"
                :class="i === active ? 'text-white' : 'text-white/65'"
                @click="selectStep(i)"
              >
                <span class="mr-2 font-mono text-sm text-sky">{{ String(i + 1).padStart(2, '0') }}</span>
                {{ step.title }}
              </button>
            </h3>
            <p class="ct-body mt-2 text-sm">{{ step.text }}</p>
            <a v-if="step.id === 'key'" :href="site.platformUrl" class="ct-link mt-1 inline-block text-sm">
              {{ labels.key }} ↗
            </a>
            <PublishedLink
              v-else-if="step.id === 'endpoint'"
              to="/docs/base-url"
              class="ct-link mt-1 inline-block text-sm"
            >
              {{ $t('guides.address') }}
            </PublishedLink>
          </li>
        </ol>
        <div class="ct-card step-art" aria-hidden="true">
          <div
            v-for="(step, i) in steps"
            :key="step.id"
            class="step-layer"
            :style="{ clipPath: i <= active ? 'circle(150% at 0% 76%)' : 'circle(0% at 0% 76%)' }"
          >
            <div class="step-terminal">
              <div class="mb-5 flex items-center gap-2">
                <img :src="site.logo" alt="" width="24" height="24" >
                <span class="ct-kicker">{{ step.art }}</span>
              </div>
              <code :class="{ 'typing-line': mounted && i === active }">
                {{ step.id === 'endpoint' ? site.gatewayOrigin : step.value }}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.step-art {
  overflow: hidden;
  min-height: clamp(185px, 23vw, 320px);
  background: var(--midnight);
}
.step-layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background:
    radial-gradient(ellipse at 75% 90%, #284fa099, transparent 65%),
    linear-gradient(135deg, var(--midnight), var(--surface));
  transition: clip-path 0.7s var(--ease-smooth);
}
.step-layer:nth-child(2) {
  background: radial-gradient(ellipse at 20% 20%, #315cb28c, transparent 68%), var(--surface);
}
.step-terminal {
  width: min(100%, 360px);
  padding: clamp(14px, 3vw, 32px);
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #05060bba;
}
.step-terminal code {
  display: block;
  color: var(--ice);
  font: clamp(11px, 1.5vw, 16px) var(--font-app-mono);
  white-space: nowrap;
}
.typing-line {
  animation: ct-type 0.9s steps(20) both;
}
@keyframes ct-type {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}
@media (min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference) {
  .process {
    min-height: 210vh;
  }
  .process-inner {
    position: sticky;
    top: max(90px, calc(50vh - 255px));
  }
}
</style>
