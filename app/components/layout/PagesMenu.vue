<script setup lang="ts">
import { pagesMenu } from '~/data/navigation'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const active = ref(0)
const previews = ref<Array<HTMLElement | null>>([])

function setPreview(index: number, element: Element | null) {
  previews.value[index] = element as HTMLElement | null
}

function previewStyle(index: number) {
  const on = index === active.value
  return {
    opacity: on ? '1' : '0',
    filter: on ? 'blur(0px)' : 'blur(14px)',
    transform: on ? 'scale(1)' : 'scale(1.06)',
    transition: 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), filter 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
  }
}

function paintArt() {
  if (!import.meta.client)
    return
  pagesMenu.forEach((page, index) => {
    const host = previews.value[index]
    if (!host || host.dataset.ready === 'true')
      return
    host.dataset.ready = 'true'
    if (!page.art)
      return
    const hit = [...document.querySelectorAll('div')].find(element => (element.getAttribute('class') || '').includes(page.art))
    const root = hit?.closest('div.overflow-hidden') || hit
    if (!root)
      return
    const copy = root.cloneNode(true) as HTMLElement
    copy.removeAttribute('id')
    copy.style.clipPath = 'none'
    copy.classList.remove('-z-10')
    host.prepend(copy)
  })
}

watch(() => props.open, async (open) => {
  if (!open)
    return
  await nextTick()
  paintArt()
})
</script>

<template>
  <div
    v-show="open"
    id="pages-menu"
    class="absolute left-1/2 top-[calc(100%+10px)] z-50 hidden w-[796px] max-w-[calc(100vw-48px)] -translate-x-1/2 rounded-[20px] border border-white/[0.08] bg-[#161618]/80 p-2 text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-[24px] backdrop-saturate-[1.2] lg:block"
    :style="{
      opacity: open ? '1' : '0',
      filter: open ? 'blur(0px)' : 'blur(6px)',
      transform: open ? 'translateX(-50%) translateY(0px) scale(1)' : 'translateX(-50%) translateY(-8px) scale(0.98)',
      transformOrigin: 'top center',
      transition: 'opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 340ms cubic-bezier(0.22, 1, 0.36, 1), filter 340ms cubic-bezier(0.22, 1, 0.36, 1)',
    }"
  >
    <div class="flex gap-2">
      <ul class="grid flex-1 grid-cols-2 gap-0.5">
        <li v-for="(page, index) in pagesMenu" :key="page.title">
          <a
            :href="page.href"
            class="block rounded-[14px] px-3.5 py-[11px] outline-none transition-colors duration-200 hover:bg-white/[0.07] focus-visible:bg-white/[0.07]"
            :class="index === active ? 'bg-white/[0.07]' : ''"
            @pointerenter="active = index"
            @focus="active = index"
            @click="emit('close')"
          >
            <span class="block font-heading text-[15px] font-medium leading-[1.4]">{{ page.title }}</span>
            <span class="mt-[3px] block text-[12.5px] leading-[1.45] text-white/60">{{ page.description }}</span>
          </a>
        </li>
      </ul>
      <div class="relative h-[299px] w-[300px] shrink-0 overflow-hidden rounded-[14px] bg-[#111]">
        <div
          v-for="(page, index) in pagesMenu"
          :key="`${page.title}-art`"
          :ref="(element) => setPreview(index, element as Element | null)"
          aria-hidden="true"
          class="absolute inset-0 overflow-hidden rounded-[14px]"
          :style="previewStyle(index)"
        >
          <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.75)_100%)]" />
          <div class="absolute inset-x-3.5 bottom-3">
            <p class="font-heading text-[15px] font-medium leading-[1.4] text-white">{{ page.title }}</p>
            <p class="mt-0.5 text-[12.5px] leading-[1.45] text-white/60">{{ page.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
