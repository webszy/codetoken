<script setup lang="ts">
defineProps<{ text: string; label: string; highlighted?: string }>()
</script>
<template>
  <div class="copy-block">
    <div class="flex items-center justify-between gap-3">
      <span class="ct-kicker">{{ label }}</span>
      <CopyButton :text="text" :label="$t('common.copyLabel', { label })" />
    </div>
    <!-- eslint-disable-next-line vue/no-v-html -- Build-time highlighting escapes source before adding token spans. -->
    <pre v-if="highlighted" tabindex="0"><code v-html="highlighted" /></pre>
    <pre v-else tabindex="0"><code>{{ text }}</code></pre>
  </div>
</template>
