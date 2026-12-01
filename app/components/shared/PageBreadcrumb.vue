<script setup lang="ts">
import type { PageLink } from '~/lib/seo'
defineProps<{ items: PageLink[] }>()
</script>

<template>
  <nav :aria-label="$t('nav.breadcrumb')" class="page-breadcrumb">
    <ol>
      <li v-for="(item, i) in items" :key="item.path">
        <span v-if="i" aria-hidden="true">/</span>
        <PublishedLink :to="item.path" :aria-current="i === items.length - 1 ? 'page' : undefined">
          {{ item.name }}
        </PublishedLink>
      </li>
    </ol>
  </nav>
</template>
