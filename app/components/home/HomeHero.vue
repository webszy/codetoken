<script setup lang="ts">
import { site } from '~/data/site'
import { providers } from '~/data/providers'
const { home } = useSiteCopy()

const copy = home.hero
const { locale } = useI18n()
const lines = copy.lines.map(line => {
  const words = locale.value === 'zh' ? [line] : line.split(' ')
  return words.map(word => word.split('**'))
})
const headingText = copy.lines.join(' ').replaceAll('**', '')
const title = ref<HTMLElement>()
const highlight = ref<HTMLElement>()
const endpoint = ref<HTMLElement>()
const feedback = ref('')
let resetTimer: ReturnType<typeof setTimeout>
let stopHighlight: (() => void) | undefined
let mounted = false
const tools = useHomeTools()
const clientGroups = [
  { label: copy.clients, tools: tools.filter(tool => tool.guides.length) },
  { label: copy.otherTools, tools: tools.filter(tool => !tool.guides.length) },
].filter(group => group.tools.length)

async function copyEndpoint() {
  try {
    await navigator.clipboard.writeText(site.gatewayOrigin)
    if (mounted) feedback.value = copy.copied
  } catch {
    if (!mounted || !endpoint.value) return
    const range = document.createRange()
    range.selectNodeContents(endpoint.value)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    feedback.value = copy.copyFailed
  }
  if (!mounted) return
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    feedback.value = ''
  }, 2400)
}

onMounted(() => {
  mounted = true
  const box = highlight.value
  const heading = title.value
  const words = [...(heading?.querySelectorAll<HTMLElement>('[data-highlight]') ?? [])]
  if (!box || !heading || !words.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  let index = 0
  function place() {
    const word = words[index]
    if (!word || !box || !heading) return
    const rect = word.getBoundingClientRect()
    // The word slides in vertically. Anchor its frame to the stationary line.
    const line = word.closest('.hero-word')!.getBoundingClientRect()
    const bounds = heading.getBoundingClientRect()
    box.style.transform = `translate(${rect.left - bounds.left}px, ${line.top - bounds.top}px)`
    box.style.width = `${rect.width}px`
    box.style.height = `${line.height}px`
    box.style.opacity = '1'
  }
  const observer = new ResizeObserver(place)
  observer.observe(heading)
  words.forEach((word) => observer.observe(word))
  const timer = window.setInterval(() => {
    index = (index + 1) % words.length
    place()
  }, 2100)
  stopHighlight = () => {
    observer.disconnect()
    window.clearInterval(timer)
  }
})
onBeforeUnmount(() => {
  mounted = false
  clearTimeout(resetTimer)
  stopHighlight?.()
})
</script>

<template>
  <section
    id="hero"
    aria-labelledby="hero-title"
    class="relative isolate overflow-hidden bg-black text-white"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(180deg,#000000_0%,#05060a_100%)]"
    >
      <div data-hero-layer class="absolute inset-0 will-change-transform">
        <canvas class="pointer-events-none absolute left-[-10%] top-[-10%] h-[120%] w-[120%]" />
        <div
          class="absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(62%_72%_at_50%_100%,rgba(15,42,107,0.42)_0%,rgba(8,26,74,0.16)_55%,rgba(8,26,74,0)_100%)]"
        />
        <div
          class="film-grain absolute -inset-[30%] animate-[grain-shift_1.1s_steps(8)_infinite] opacity-[0.28] mix-blend-overlay"
        />
      </div>
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_65%_36%_at_50%_24%,rgba(0,0,0,0.8),transparent)]"
      />
      <div class="absolute inset-x-0 bottom-0 h-[15%] bg-gradient-to-b from-transparent to-background" />
    </div>
    <div
      class="relative flex w-full flex-col items-center gap-12 px-5 pt-[128px] pb-[72px] md:gap-[72px] md:px-10 md:pt-[176px] md:pb-24 xl:pt-[204px] xl:pb-28"
    >
      <div class="flex w-full max-w-[836px] flex-col items-center gap-6 text-center">
        <span class="ct-eyebrow font-mono uppercase tracking-[.1em]">{{ copy.eyebrow }}</span>
        <h1
          id="hero-title"
          ref="title"
          class="relative font-heading text-[min(7.5vw,42px)] leading-[1.08] tracking-[-0.015em] sm:text-[52px] md:text-[60px] xl:text-[68px]"
        >
          <span class="sr-only">{{ headingText }}</span>
          <span v-for="(line, lineIndex) in lines" :key="lineIndex" aria-hidden="true" class="block whitespace-nowrap">
            <span
              v-for="(parts, i) in line"
              :key="i"
              class="hero-word"
            >
              <span :style="{ animationDelay: `${(lineIndex + i) * 75}ms` }">
                <template v-for="(part, partIndex) in parts" :key="partIndex">
                  <span v-if="partIndex % 2" data-highlight class="inline-block">{{ part }}</span>
                  <template v-else>{{ part }}</template>
                </template>
              </span>
              {{ ' ' }}
            </span>
          </span>
          <span ref="highlight" aria-hidden="true" class="hero-highlight" />
        </h1>
        <p class="ct-body max-w-[570px] text-balance">{{ copy.description }}</p>
        <div class="flex flex-wrap justify-center gap-3">
          <ActionLink />
          <ActionLink :label="copy.pricing" href="/pricing" secondary />
        </div>
        <div id="docs" class="endpoint-wrap">
          <button type="button" class="endpoint" :aria-label="copy.copy" @click="copyEndpoint">
            <span class="text-sky">{{ copy.endpoint }}</span>
            <code ref="endpoint">{{ site.gatewayOrigin }}</code>
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
            >
              <rect x="7" y="7" width="10" height="10" rx="2" />
              <path d="M13 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h1" />
            </svg>
          </button>
          <span role="status" class="copy-status">{{ feedback }}</span>
        </div>
      </div>
      <figure class="gateway-flow" :aria-label="copy.diagram">
        <div class="flow-side flow-left">
          <div class="flow-card">
            <template v-for="group in clientGroups" :key="group.label">
              <p class="ct-kicker">{{ group.label }}</p>
              <div v-for="tool in group.tools" :key="tool.id" class="flow-row">
                <img :src="tool.logo" alt="" class="ct-brand shrink-0" >
                <span class="min-w-0 wrap-anywhere">{{ tool.name }}</span>
              </div>
            </template>
          </div>
        </div>
        <div class="flow-core flow-card">
          <div class="flex items-center justify-center gap-2">
            <img :src="site.logo" alt="" width="26" height="26" >
            <span class="font-heading text-xl">{{ site.name }}</span>
          </div>
          <p class="ct-kicker mt-1 text-center">{{ copy.gateway }}</p>
          <svg viewBox="0 0 280 120" fill="none" aria-hidden="true" class="flow-diagram">
            <defs>
              <linearGradient id="flow-line" gradientUnits="userSpaceOnUse" x1="10" x2="270" y1="60" y2="60">
                <stop stop-color="#2a55d6" />
                <stop offset=".5" stop-color="#b9d1ff" />
                <stop offset="1" stop-color="#2a55d6" />
              </linearGradient>
            </defs>
            <g stroke="url(#flow-line)" stroke-width="1.5">
              <path
                v-for="y in [22, 60, 98]"
                :key="y"
                :d="`M10 ${y} C78 ${y} 76 60 140 60 S202 ${y} 270 ${y}`"
              />
            </g>
            <g class="flow-packets" fill="#c9dcff">
              <circle v-for="(y, i) in [22, 60, 98]" :key="y" r="3.5">
                <animateMotion
                  :path="`M10 ${y} C78 ${y} 76 60 140 60 S202 ${y} 270 ${y}`"
                  dur="4.5s"
                  :begin="`${i * -1.5}s`"
                  repeatCount="indefinite"
                  keyPoints="0;1;1;0"
                  keyTimes="0;.42;.55;1"
                  calcMode="linear"
                />
              </circle>
            </g>
            <circle cx="140" cy="60" r="12" fill="#102450" stroke="#739afe" />
            <circle cx="140" cy="60" r="4" fill="#d6e4ff" />
          </svg>
          <div class="flow-legend">
            <span>{{ copy.request }} →</span>
            <span>← {{ copy.response }}</span>
          </div>
        </div>
        <div class="flow-side flow-right">
          <div class="flow-card">
            <p class="ct-kicker">{{ copy.providers }}</p>
            <div v-for="provider in providers" :key="provider.id" class="flow-row">
              <img :src="provider.logo" alt="" class="ct-brand" >
              {{ provider.name }}
            </div>
          </div>
        </div>
        <figcaption class="sr-only">{{ copy.diagram }}</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.hero-word {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
  margin-inline: 0.085em;
}
.hero-word > span {
  display: inline-block;
  animation: ct-word-in 0.72s var(--ease-smooth) both;
}
.hero-highlight {
  position: absolute;
  pointer-events: none;
  left: 0;
  top: 0;
  opacity: 0;
  border: 1px solid #8fb0ff78;
  border-radius: 5px;
  background: #2a55d610;
  transition:
    transform var(--duration-highlight) var(--ease-highlight),
    width var(--duration-highlight) var(--ease-highlight),
    height var(--duration-highlight);
}
.endpoint-wrap {
  position: relative;
  max-width: 100%;
}
.endpoint {
  padding: 7px 11px;
  border: 1px solid var(--line);
  border-radius: var(--radius-control);
  background: #05060b9e;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  color: #ffffffcf;
  font: 12px/1.5 var(--font-app-mono);
  cursor: pointer;
}
.copy-status {
  position: absolute;
  top: 100%;
  inset-inline: 0;
  color: var(--sky);
  font-size: 12px;
}
.gateway-flow {
  display: grid;
  grid-template-columns: 1fr 1.14fr 1fr;
  align-items: center;
  gap: clamp(5px, 1.5vw, 20px);
  width: min(100%, 930px);
}
.flow-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: clamp(10px, 2vw, 24px);
  border: 1px solid var(--line);
  border-radius: 28px;
  background: linear-gradient(155deg, #192540c4, #0b1020cf 65%);
  backdrop-filter: blur(18px);
  box-shadow: 0 30px 60px -30px #000e;
  animation: float-y 6.8s ease-in-out infinite;
}
.flow-side {
  min-width: 0;
}
.flow-left {
  transform: translateY(17px) rotate(-3deg);
}
.flow-right {
  transform: translateY(17px) rotate(3deg);
}
.flow-right .flow-card {
  animation-delay: -3s;
}
.flow-core {
  gap: 3px;
  padding-block: clamp(14px, 3vw, 32px);
  border-color: #507ce479;
  background: linear-gradient(145deg, #192a50df, #090f21e8 75%);
  box-shadow: var(--shadow-glow);
  animation-duration: 5.6s;
  z-index: 1;
}
.flow-row {
  display: flex;
  align-items: center;
  gap: 0.65em;
  border-radius: 12px;
  background: #ffffff08;
  border: 1px solid var(--hairline);
  padding: 0.68em 0.8em;
  font: 500 15px/1.35 var(--font-app-heading);
}
.flow-diagram {
  width: 100%;
  margin-block: 10px;
}
.flow-legend {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  color: var(--sky);
  font: 11px/1.3 var(--font-app-mono);
}
@media (max-width: 600px) {
  .gateway-flow {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.98fr) minmax(0, 1fr);
    gap: 4px;
  }
  .flow-card {
    padding: 10px 5px;
    border-radius: 14px;
    gap: 5px;
  }
  .flow-row {
    padding: 5px 3px;
    font-size: 11px;
    gap: 4px;
    border-radius: 6px;
  }
  .flow-core span {
    font-size: 12px;
  }
  .flow-core img {
    width: 17px;
    height: 17px;
  }
  .flow-core .flex {
    gap: 2px;
  }
  .flow-card .ct-kicker {
    font-size: 8px;
    letter-spacing: 0.01em;
  }
  .flow-legend {
    flex-wrap: wrap;
    justify-content: center;
  }
  .flow-legend span {
    font-size: 8px;
  }
  .flow-diagram {
    margin: 4px 0;
  }
  .flow-side {
    transform: none;
  }
  .endpoint {
    font-size: 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .flow-packets {
    display: none;
  }
  .hero-word > span,
  .flow-card {
    animation: none;
  }
}
</style>
