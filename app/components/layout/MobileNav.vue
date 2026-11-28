<script setup lang="ts">
import { apiKeyHref, mobileNav } from '~/data/navigation'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <div
    v-show="open"
    id="mobile-menu"
    class="pointer-events-auto fixed inset-0 -z-10 overflow-y-auto bg-[#0e0e10]/80 backdrop-blur-2xl lg:hidden"
    :style="{
      opacity: open ? '1' : '0',
      transition: 'opacity 350ms cubic-bezier(0.22, 1, 0.36, 1)',
    }"
  >
    <div class="flex min-h-full flex-col justify-between gap-10 px-6 pb-10 pt-28">
      <ul class="flex flex-col">
        <li
          v-for="(item, index) in mobileNav"
          :key="item.label"
          class="border-b border-white/10"
          :style="{
            animation: open ? `ct-menu-in 500ms cubic-bezier(0.22, 1, 0.36, 1) ${60 + index * 45}ms both` : 'none',
          }"
        >
          <a
            :href="item.href"
            class="group/link flex items-center justify-between py-3.5 font-heading text-[28px] leading-[1.2] tracking-[-0.01em] text-white outline-none focus-visible:text-sky"
            @click="emit('close')"
          >
            {{ item.label }}
            <svg aria-hidden="true" class="size-6 text-white/40 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-sky" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </a>
        </li>
      </ul>
      <a
        :href="apiKeyHref"
        target="_blank"
        rel="noopener noreferrer"
        class="group/btn relative inline-flex h-12 w-full items-center justify-between overflow-hidden rounded-[16px] bg-[linear-gradient(180deg,#0f2a6b_0%,#1a3c99_62%,#2a55d6_100%)] pr-2 text-white shadow-glow outline-none"
        @click="emit('close')"
      >
        <span class="sr-only">Get API Key</span>
        <RollText text="Get API Key" class="px-4 font-heading text-[14px] font-medium leading-5" />
        <span class="relative grid size-9 shrink-0 place-items-center rounded-[12px] bg-white text-navy">
          <svg aria-hidden="true" class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </span>
      </a>
    </div>
  </div>
</template>
