<script setup lang="ts">
import type { Provider } from '~/types/catalog'
defineProps<{ provider: Provider }>()
</script>

<template>
  <span class="provider-mark">
    <img :src="provider.logo" class="ct-brand" alt="" width="28" height="28" >
  </span>
</template>
