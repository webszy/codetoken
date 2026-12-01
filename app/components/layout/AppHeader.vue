<script setup lang="ts">
import { primaryNav } from '~/data/navigation'
import { site } from '~/data/site'
const { labels } = useSiteCopy()

const route = useRoute()
const navRef = ref<HTMLElement | null>(null)
const scrolled = ref(false)
const theme = ref<'dark' | 'light'>('dark')
const mobileOpen = ref(false)
const menuButton = ref<HTMLButtonElement>()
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

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && mobileOpen.value) {
    mobileOpen.value = false
    menuButton.value?.focus()
  }
}

function onResize() {
  if (window.innerWidth >= 1024) mobileOpen.value = false
  onScroll()
}

watch(mobileOpen, (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : ''
})

watch(() => route.fullPath, () => {
  mobileOpen.value = false
})

onMounted(() => {
  readChrome()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onKeydown)
  if (frame)
    window.cancelAnimationFrame(frame)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-3 z-50 px-4 md:top-5 md:px-10">
    <nav
      ref="navRef"
      :aria-label="$t('nav.main')"
      class="pointer-events-auto relative mx-auto flex items-center justify-between rounded-[22px] border transition-[max-width,padding,background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-smooth"
      :class="barClass"
    >
      <PublishedLink
        to="/"
        :aria-label="$t('nav.homeLabel')"
        class="rounded-xl outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
        :class="onDark ? 'text-white' : 'text-ink'"
      >
        <SiteLogo />
      </PublishedLink>

      <ul class="hidden items-center lg:flex">
        <li v-for="item in primaryNav" :key="item.href">
          <ModelsMenu v-if="item.href === '/models'" />
          <PublishedLink
            v-else :to="item.href"
            class="relative inline-flex h-10 items-center gap-1 rounded-full px-4 font-heading text-[16px] leading-6 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70"
            :class="onDark ? 'text-white/75 hover:text-white' : 'text-ink/75 hover:text-ink'"
          >
            {{ item.key ? $t(item.key) : item.name }}
          </PublishedLink>
        </li>
      </ul>

      <div class="flex items-center gap-2">
        <LanguageMenu />
        <a
          :href="site.platformUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="group/btn relative hidden h-[41px] items-center overflow-hidden rounded-[12px] px-5 font-heading text-[14px] font-medium leading-[21px] outline-none transition-[background-color,color,scale] duration-300 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-electric/70 lg:inline-flex"
          :class="onDark ? 'bg-white text-ink' : 'bg-ink text-white'"
        >
          <span class="sr-only">{{ labels.key }}</span>
          <RollText :text="labels.key" /><span aria-hidden="true" class="ml-1">↗</span>
        </a>
        <button
          ref="menuButton"
          type="button"
          :aria-label="mobileOpen ? $t('nav.close') : $t('nav.open')"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-menu"
          class="relative size-11 rounded-[14px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-electric/70 lg:hidden"
          :class="onDark ? 'bg-white/10' : 'bg-ink/[0.08]'"
          @click="mobileOpen = !mobileOpen"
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

    </nav>
    <MobileNav :open="mobileOpen" @close="mobileOpen = false" />
  </header>
</template>
