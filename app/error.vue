<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

function home() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-white">
    <p class="font-mono text-[12px] tracking-[0.14em] text-sky">
      {{ error.statusCode || 404 }}
    </p>
    <h1 class="mt-4 max-w-[16ch] font-heading text-[40px] leading-[1.1] tracking-[-0.02em]">
      This preview page is not available yet.
    </h1>
    <button
      type="button"
      class="mt-8 inline-flex h-12 items-center rounded-[16px] bg-white px-5 font-heading text-[14px] font-medium text-ink"
      @click="home"
    >
      Back to CodeToken
    </button>
  </div>
</template>
