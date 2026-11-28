<script setup lang="ts">
import { apiKeyHref, pagesMenu, primaryNav } from '~/data/navigation'

const route = useRoute()
const navRef = ref<HTMLElement | null>(null)
const scrolled = ref(false)
const theme = ref<'dark' | 'light'>('dark')
const pagesOpen = ref(false)
const mobileOpen = ref(false)
let closeTimer = 0
let frame = 0

const onDark = computed(() => mobileOpen.value || theme.value === 'dark')

const barClass = computed(() => {
  if (scrolled.value && !mobileOpen.value) {
    return onDark.value
      ? 'max-w-[1120px] border-white/10 bg-[#141416]/60 py-2 pl-4 pr-2 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.55)] backdrop-blur-xl backdrop-saturate-150 md:pl-5'
      : 'max-w-[1120px] border-ink/[0.06] bg-white/70 py-2 pl-4 pr-2 shadow-[0_16px_40px_-20px_rgba(26,26,28,0.3)] backdrop-blur-xl backdrop-saturate-150 md:pl-5'
  }
  return 'max-w-[1280px] border-transparent bg-transparent py-2 pl-0 pr-0'
})

function linkClass(href: string) {
  const active = !href.includes('#') && route.path === href
  const pagesActive = href === '#pages' && (pagesOpen.value || pagesMenu.some(page => !page.href.includes('#') && route.path === page.href))
  const on = active || pagesActive
  if (onDark.value)
    return on ? 'text-white' : 'text-white/60 hover:text-white'
  return on ? 'text-ink' : 'text-ink/60 hover:text-ink'
}

function readChrome() {
  frame = 0
  scrolled.value = window.scrollY > 24
  const nav = navRef.value
  if (!nav)
    return
  const rect = nav.getBoundingClientRect()
  const y = rect.top + Math.min(rect.height, 76) / 2
  const hit = document.elementsFromPoint(window.innerWidth / 2, y).find(element => !nav.contains(element))
  const owner = hit?.closest('[data-nav-theme]')
  theme.value = owner?.getAttribute('data-nav-theme') === 'light' ? 'light' : 'dark'
}

function onScroll() {
  if (!frame)
    frame = window.requestAnimationFrame(readChrome)
}

function openPages() {
  window.clearTimeout(closeTimer)
  pagesOpen.value = true
}

function scheduleClose() {
  window.clearTimeout(closeTimer)
  closeTimer = window.setTimeout(() => {
    pagesOpen.value = false
  }, 160)
}

function toggleMobile() {
  mobileOpen.value = !mobileOpen.value
  if (mobileOpen.value)
    pagesOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape')
    return
  pagesOpen.value = false
  mobileOpen.value = false
}

function onPointerDown(event: PointerEvent) {
  if (!pagesOpen.value)
    return
  const target = event.target
  if (target instanceof Node && navRef.value?.contains(target))
    return
  pagesOpen.value = false
}

watch(mobileOpen, (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : ''
})

watch(() => route.fullPath, () => {
  pagesOpen.value = false
  mobileOpen.value = false
})

onMounted(() => {
  readChrome()
  window.setTimeout(readChrome, 650)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('pointerdown', onPointerDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onPointerDown)
  window.clearTimeout(closeTimer)
  if (frame)
    window.cancelAnimationFrame(frame)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-3 z-50 px-4 md:top-5 md:px-10">
    <nav
      ref="navRef"
      aria-label="Main"
      class="pointer-events-auto relative mx-auto flex items-center justify-between rounded-[22px] border transition-[max-width,padding,background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-smooth"
      :class="barClass"
    >
      <NuxtLink
        to="/"
        aria-label="CodeToken home"
        class="rounded-xl outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
        :class="onDark ? 'text-white' : 'text-ink'"
      >
        <SiteLogo />
      </NuxtLink>

      <ul class="absolute left-1/2 hidden -translate-x-1/2 items-center lg:flex">
        <li>
          <NuxtLink
            :to="primaryNav[0]!.href"
            class="relative inline-flex h-10 items-center gap-1 rounded-full px-4 font-heading text-[16px] leading-6 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
            :class="linkClass(primaryNav[0]!.href)"
          >
            {{ primaryNav[0]!.label }}
          </NuxtLink>
        </li>
        <li @pointerenter="(event: PointerEvent) => event.pointerType === 'mouse' && openPages()" @pointerleave="(event: PointerEvent) => event.pointerType === 'mouse' && scheduleClose()">
          <button
            type="button"
            aria-controls="pages-menu"
            :aria-expanded="pagesOpen"
            class="relative inline-flex h-10 items-center gap-1 rounded-full px-4 font-heading text-[16px] leading-6 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
            :class="linkClass('#pages')"
            @click="pagesOpen = !pagesOpen"
          >
            Pages
            <svg
              aria-hidden="true"
              class="size-4 transition-transform duration-[350ms] ease-smooth"
              :class="pagesOpen ? 'rotate-180' : ''"
              fill="none"
              height="24"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.6"
              viewBox="0 0 24 24"
              width="24"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </li>
        <li v-for="item in primaryNav.slice(1)" :key="item.label">
          <a
            :href="item.href"
            class="relative inline-flex h-10 items-center gap-1 rounded-full px-4 font-heading text-[16px] leading-6 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
            :class="linkClass(item.href)"
          >
            {{ item.label }}
          </a>
        </li>
      </ul>

      <div class="flex items-center gap-2">
        <a
          :href="apiKeyHref"
          target="_blank"
          rel="noopener noreferrer"
          class="group/btn relative hidden h-[41px] items-center overflow-hidden rounded-[12px] px-5 font-heading text-[14px] font-medium leading-[21px] outline-none transition-[background-color,color,scale] duration-300 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-electric/70 lg:inline-flex"
          :class="onDark ? 'bg-white text-ink' : 'bg-ink text-white'"
        >
          <span class="sr-only">Get API Key</span>
          <RollText text="Get API Key" />
        </a>
        <button
          type="button"
          :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-menu"
          class="relative size-11 rounded-[14px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70 lg:hidden"
          :class="onDark ? 'bg-white/10' : 'bg-ink/[0.08]'"
          @click="toggleMobile"
        >
          <span
            class="absolute left-[13px] h-[2px] w-[18px] rounded-full transition-[top,rotate,background-color] duration-300 ease-smooth"
            :class="[onDark ? 'bg-white' : 'bg-ink', mobileOpen ? 'top-[21px] rotate-45' : 'top-[17px]']"
          />
          <span
            class="absolute left-[13px] h-[2px] w-[18px] rounded-full transition-[top,rotate,background-color] duration-300 ease-smooth"
            :class="[onDark ? 'bg-white' : 'bg-ink', mobileOpen ? 'top-[21px] -rotate-45' : 'top-[25px]']"
          />
        </button>
      </div>

      <PagesMenu :open="pagesOpen" @close="pagesOpen = false" @pointerenter="openPages" @pointerleave="scheduleClose" />
    </nav>
    <MobileNav :open="mobileOpen" @close="mobileOpen = false" />
  </header>
</template>
