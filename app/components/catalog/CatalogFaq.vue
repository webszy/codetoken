<script setup lang="ts">
import type { Faq } from '~/copy/catalog.en'
defineProps<{ title: string; items: Faq[] }>()
</script>

<template>
  <section class="catalog-section">
    <h2>{{ title }}</h2>
    <details v-for="item in items" :key="item.question" class="catalog-question">
      <summary>{{ item.question }}</summary>
      <p class="ct-body">{{ item.answer }}</p>
    </details>
  </section>
</template>
