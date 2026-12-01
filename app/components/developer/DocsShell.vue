<script setup lang="ts">
defineProps<{ headings: { id: string; text: string; level?: number }[] }>()
</script>
<template>
  <main id="main" class="catalog-page">
    <div class="ct-container docs-layout">
      <DocsNav />
      <article class="doc-article"><slot /></article>
      <nav :aria-label="$t('docs.onPage')" class="doc-toc">
        <p class="ct-kicker">{{ $t('docs.onPage') }}</p>
        <ul>
          <li v-for="h in headings" :key="h.id" :class="{ 'toc-child': h.level === 3 }">
            <a :href="`#${h.id}`">{{ h.text }}</a>
          </li>
        </ul>
      </nav>
    </div>
  </main>
</template>
