<script setup lang="ts">
import type { PageLink } from '~/lib/seo'
defineProps<{ crumbs: PageLink[]; title: string; description: string; eyebrow?: string }>()
</script>

<template>
  <header class="catalog-hero">
    <PageBreadcrumb :items="crumbs" />
    <div class="catalog-hero-grid">
      <div>
        <div v-if="eyebrow || $slots.label" class="catalog-hero-label">
          <slot name="label">
            <span class="ct-kicker">{{ eyebrow }}</span>
          </slot>
        </div>
        <h1>{{ title }}</h1>
        <p class="ct-body">{{ description }}</p>
        <div v-if="$slots.actions" class="catalog-actions"><slot name="actions" /></div>
      </div>
      <div v-if="$slots.aside" class="hero-aside"><slot name="aside" /></div>
    </div>
  </header>
</template>
