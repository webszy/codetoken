<script setup lang="ts">
import type { PageLink } from '~/lib/seo'
defineProps<{ guides: PageLink[]; name: string }>()
</script>

<template>
  <div class="resource-links mt-auto">
    <PublishedLink
      v-for="guide in guides"
      :key="guide.path"
      :to="guide.path"
      class="ct-link"
      :aria-label="guide.name === name ? $t('guides.viewName', { name }) : undefined"
    >
      {{ guide.name === name ? $t('guides.viewGuide') : guide.name + ' →' }}
    </PublishedLink>
  </div>
</template>
