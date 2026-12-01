<script setup lang="ts">
import type { SectionCopy } from '~/copy/home'
defineProps<{ id: string; copy: SectionCopy; center?: boolean }>()
</script>

<template>
  <div class="ct-heading" :class="{ 'ct-heading-center': center }">
    <span v-if="copy.eyebrow" class="ct-eyebrow reveal">{{ copy.eyebrow }}</span>
    <h2 :id="id" class="ct-title reveal">
      {{ copy.title }}
      <span v-if="copy.accent" class="text-electric">{{ copy.accent }}</span>
    </h2>
    <p v-if="copy.description" class="ct-body reveal">{{ copy.description }}</p>
  </div>
</template>
