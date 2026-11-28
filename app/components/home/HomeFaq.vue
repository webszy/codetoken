<script setup lang="ts">
import { faqItems, securityPoints } from '~/data/faq'

const openIndex = ref(1)
const baseId = useId()

function toggle(index: number) {
  openIndex.value = openIndex.value === index ? -1 : index
}

function triggerId(index: number) {
  return `${baseId}-trigger-${index}`
}

function panelId(index: number) {
  return `${baseId}-panel-${index}`
}
</script>

<template>
  <section id="faq" aria-labelledby="faq-title" class="relative overflow-hidden px-5 pb-[88px] pt-[72px] md:px-10 md:pb-[120px] md:pt-24 xl:px-20 xl:pb-[156px] xl:pt-28">
    <div aria-hidden="true" class="pointer-events-none absolute left-1/2 top-[60%] h-[520px] w-[1133px] max-w-[170vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(56%_56%_at_50%_44%,rgba(42,85,214,0.3)_0%,rgba(42,85,214,0)_100%)] blur-[90px]" />
    <div class="relative mx-auto flex w-full max-w-[1280px] flex-col gap-14 md:gap-[72px]">
      <div class="mx-auto flex w-full max-w-[800px] flex-col items-center gap-5 text-center">
        <div class="reveal">
          <span class="relative inline-flex h-[30px] items-center gap-1 whitespace-nowrap rounded-[12px] bg-navy/50 px-2.5 text-[12px] leading-[1.5] text-ice ring-1 ring-inset ring-electric/40 backdrop-blur-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" class="size-4 opacity-90" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <path d="M12 17h.01" />
            </svg>
            FAQ
          </span>
        </div>
        <div class="flex w-full flex-col items-center gap-6">
          <div class="flex flex-col items-center gap-3">
            <h2 id="faq-title" class="reveal text-balance font-heading text-[34px] leading-[1.15] tracking-[-0.012em] text-white md:text-[44px] xl:text-[52px] xl:leading-[1.2]">
              Frequently asked <span class="text-electric">questions</span>
            </h2>
            <p class="reveal max-w-[720px] text-pretty text-[16px] leading-[1.55] text-white/60 md:text-[18px] md:leading-[1.5]">
              Everything you need to know about deploying<br class="hidden sm:block">
              Nexagent agents in your organization.
            </p>
          </div>
        </div>
      </div>

      <div class="mx-auto flex w-full max-w-[645px] flex-col gap-1">
        <div
          v-for="(item, index) in faqItems"
          :key="item.question"
          class="reveal overflow-hidden rounded-[28px] backdrop-blur-[20px] transition-colors duration-[350ms] md:rounded-[40px]"
          :class="openIndex === index
            ? 'bg-surface-raised shadow-[inset_0_0_0_1px_rgba(42,85,214,0.35),0_24px_60px_-30px_rgba(42,85,214,0.5)]'
            : 'bg-white/[0.04] ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.07]'"
        >
          <h3>
            <button
              :id="triggerId(index)"
              type="button"
              class="flex w-full items-center gap-6 px-6 py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric md:gap-[42px] md:p-8"
              :aria-expanded="openIndex === index"
              :aria-controls="panelId(index)"
              @click="toggle(index)"
            >
              <span class="flex-1 font-heading text-[18px] leading-[1.5] text-white transition-colors duration-[350ms] md:text-[20px]">
                {{ item.question }}
              </span>
              <span
                class="grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-[350ms]"
                :class="openIndex === index ? 'bg-electric text-white' : 'bg-navy/60 text-sky ring-1 ring-inset ring-electric/30'"
              >
                <svg aria-hidden="true" class="size-4 transition-transform duration-500 ease-swing" :class="openIndex === index ? 'rotate-45' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>
              </span>
            </button>
          </h3>
          <div
            :id="panelId(index)"
            role="region"
            :aria-labelledby="triggerId(index)"
            class="grid transition-[grid-template-rows,opacity] duration-500 ease-smooth"
            :class="openIndex === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
          >
            <div class="overflow-hidden">
              <div class="px-6 pb-7 pr-12 md:px-8 md:pb-8 md:pr-[88px]">
                <p class="text-[16px] leading-[1.5] text-white/60">
                  {{ item.answer }}
                </p>
                <div v-if="item.security" class="flex flex-col gap-6 pt-6">
                  <ul class="flex flex-wrap gap-2">
                    <li
                      v-for="point in securityPoints"
                      :key="point"
                      class="flex items-center gap-2 rounded-full bg-white/[0.06] py-1.5 pl-1.5 pr-3.5 text-[14px] leading-[1.5] text-white/80 ring-1 ring-inset ring-white/10"
                    >
                      <span class="grid size-[18px] place-items-center rounded-full bg-electric text-white">
                        <svg aria-hidden="true" class="size-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      {{ point }}
                    </li>
                  </ul>
                  <a class="group/sec inline-flex items-center gap-2.5 text-[16px] leading-[1.5] text-white outline-none focus-visible:text-sky" href="#contact">
                    Read our security overview
                    <span aria-hidden="true" class="h-px w-[21px] bg-white transition-[width,background-color] duration-300 ease-smooth group-hover/sec:w-9 group-hover/sec:bg-electric" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
