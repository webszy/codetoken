<script setup lang="ts">
import { site } from '~/data/site'
const { labels } = useSiteCopy()
const props = withDefaults(defineProps<{ href?: string; label?: string; secondary?: boolean }>(), {
  href: undefined,
  label: undefined,
})
const text = computed(() => props.label ?? labels.key)
</script>

<template>
  <PublishedLink
    :to="href?.startsWith('#') ? { path: $route.path, hash: href, query: $route.query } : href ?? site.platformUrl"
    class="ct-action group/btn"
    :class="{ 'ct-action-secondary': secondary }"
  >
    <span class="sr-only">{{ text }}</span>
    <RollText :text="text" />
    <span aria-hidden="true" class="ct-action-arrow">{{ secondary ? '→' : '↗' }}</span>
  </PublishedLink>
</template>
