<script setup lang="ts">
const { home } = useSiteCopy()
</script>

<template>
  <section
    id="get-started"
    aria-labelledby="cta-title"
    class="relative px-5 py-10 md:px-10 md:py-16 xl:px-20 xl:py-20"
  >
    <div
      class="ct-container relative isolate flex flex-col items-center overflow-hidden rounded-[32px] bg-midnight px-5 py-[72px] text-center ring-1 ring-inset ring-white/10 md:rounded-[40px] md:px-10 md:py-24 xl:py-[120px]"
    >
      <div
        aria-hidden="true"
        class="pointer-events-none absolute top-[38%] left-1/2 -z-10 h-[360px] w-[820px] max-w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(42,85,214,0.42)_0%,rgba(15,42,107,0.38)_45%,transparent_100%)] blur-[60px]"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-[radial-gradient(70%_80%_at_50%_100%,rgba(8,26,74,0.9),transparent)]"
      />
      <SectionHeading id="cta-title" :copy="home.contact" center />
      <div class="reveal mt-8"><ActionLink /></div>
    </div>
  </section>
</template>
