<script setup lang="ts">
import { footerNav } from '~/data/navigation'
import { site } from '~/data/site'
</script>

<template>
  <footer
    data-nav-theme="dark"
    class="relative isolate overflow-hidden text-white"
    style="background: var(--gradient-footer)"
  >
    <canvas
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 size-full opacity-90 blur-[3px]"
      width="132"
      height="54"
    />
    <div class="px-5 pt-16 pb-8 md:px-10 md:pt-20 xl:px-20 xl:pt-24">
      <div class="ct-container flex flex-col gap-10">
        <div class="flex flex-col gap-12 lg:flex-row lg:justify-between lg:gap-20">
          <div class="max-w-[330px]">
            <PublishedLink to="/" :aria-label="$t('nav.homeLabel')"><SiteLogo /></PublishedLink>
            <p class="ct-body mt-4">
              {{ $t('nav.footerIntro') }}
            </p>
          </div>
          <nav :aria-label="$t('nav.footer')" class="grid flex-1 grid-cols-2 gap-8 lg:max-w-[760px] lg:grid-cols-4">
            <div v-for="group in footerNav" :key="group.key">
              <h2 class="font-heading text-[20px]">{{ $t(group.key) }}</h2>
              <ul class="mt-6 grid gap-4">
                <li v-for="link in group.links" :key="link.href">
                  <PublishedLink :to="link.href" class="ct-footer-link">{{ link.key ? $t(link.key) : link.name }}</PublishedLink>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <p class="border-t border-white/10 pt-7 text-center text-sm text-white/65">
          {{ $t('nav.copyright') }} {{ site.name }}{{ $t('nav.rights') }}
        </p>
      </div>
    </div>
  </footer>
</template>
