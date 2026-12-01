<script setup lang="ts">
import { providers } from '~/data/providers'
import { getIndexableIntegrations } from '~/lib/developer-directory'
const { home } = useSiteCopy()
const groups = [
  { label: home.clients.providers, items: providers },
  { label: home.clients.tools, items: getIndexableIntegrations() },
]
</script>

<template>
  <section
    id="clients"
    aria-labelledby="clients-title"
    class="flex flex-col items-center gap-[42px] py-[72px] md:py-24 xl:py-28"
  >
    <h2
      id="clients-title"
      class="reveal px-5 text-center font-mono text-sm tracking-[.1em] text-white/75 uppercase"
    >
      {{ home.clients.title }}
    </h2>
    <div
      class="marquee reveal w-full overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
    >
      <div class="marquee-track flex w-max animate-marquee items-center">
        <div
          v-for="repeat in 4"
          :key="repeat"
          :aria-hidden="repeat > 1 || undefined"
          class="flex items-center"
        >
          <div
            v-for="group in groups"
            :key="group.label"
            class="flex items-center gap-8 pr-8 md:gap-12 md:pr-12"
          >
            <span class="ct-kicker border-l border-white/20 pl-6">{{ group.label }}</span>
            <span
              v-for="item in group.items"
              :key="item.id"
              class="inline-flex items-center gap-2 whitespace-nowrap font-heading text-2xl text-white/80"
            >
              <img class="ct-brand" :src="item.logo" alt="" >
              {{ item.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
