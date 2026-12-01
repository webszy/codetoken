<script setup lang="ts">
import { catalogSource } from '~/data/catalog-source'
const { labels } = useSiteCopy()
</script>

<template>
  <p v-if="catalogSource.mode === 'mock'" class="catalog-notice">
    <span>{{ labels.mock }}</span>
    {{ labels.mockNote }}
  </p>
</template>

<style scoped>
.catalog-notice {
  color: var(--muted-foreground);
  font-size: 13px;
  line-height: 1.6;
}
.catalog-notice span {
  display: inline-block;
  color: var(--ice);
  font: 500 11px/1.5 var(--font-app-mono);
  padding: 2px 7px;
  border: 1px solid var(--line);
  border-radius: 6px;
  margin-right: 5px;
}
</style>
