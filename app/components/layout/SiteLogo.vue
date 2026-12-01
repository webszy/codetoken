<script setup lang="ts">
import { site } from '~/data/site'
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <img :src="site.logo" alt="" width="34" height="34">
    <span class="font-heading text-[27px] leading-none tracking-[-0.035em]">{{ site.name }}</span>
  </span>
</template>
