<script setup lang="ts">
import type { GuideContent } from '~/types/developer'
defineProps<{ content: Pick<GuideContent, 'blocks' | 'headings'> }>()
</script>
<template>
  <div class="guide-body">
    <template v-for="(block, i) in content.blocks" :key="i">
      <!-- eslint-disable-next-line vue/no-v-html -- Only build-time Markdown with raw HTML disabled reaches this sink. -->
      <div v-if="block.kind === 'prose'" class="guide-prose" v-html="block.html" />
      <CopyBlock
        v-else
        :label="block.language === 'text' ? $t('common.plainText') : block.language"
        :text="block.text"
        :highlighted="block.html"
      />
    </template>
  </div>
</template>
