<script setup lang="ts">
import { pathLocale } from '../../shared/locales'
const route = useRoute()
const language = computed(() => pathLocale(route.path))
</script>
<template>
  <div class="font-sans text-white">
    <a href="#main" class="sr-only z-[60] rounded-xl bg-white px-4 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
      {{ $t('nav.skip') }}
    </a>
    <AppHeader :key="language" />
    <div class="flex min-h-screen flex-col overflow-x-clip">
      <slot />
    </div>
    <AppFooter :key="language" />
  </div>
</template>
