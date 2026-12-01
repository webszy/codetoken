<script setup lang="ts">
const { home } = useSiteCopy()
</script>

<template>
  <section id="advantage" aria-labelledby="advantage-title" class="ct-section">
    <div class="ct-container ct-stack items-center text-center">
      <SectionHeading id="advantage-title" :copy="home.advantage" center />
      <PricingSummary class="w-full" />
    </div>
  </section>
</template>
