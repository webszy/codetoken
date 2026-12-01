<script setup lang="ts">
const props = defineProps<{ text: string }>()
const root = ref<HTMLElement>()
const animated = ref(false)
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (
    !root.value ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window)
  )
    return
  observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      animated.value = true
      observer?.disconnect()
    }
  })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
const chars = computed(() => Array.from(props.text))
</script>

<template>
  <span ref="root" class="ct-digits tabular-nums">
    <span class="sr-only">{{ text }}</span>
    <span :key="text" aria-hidden="true" class="inline-flex" :class="{ 'ct-rolling': animated }">
      <span v-for="(char, index) in chars" :key="index" class="ct-digit" :style="{ '--order': index }">
        {{ char }}
        <span v-if="/^\d$/.test(char)" class="ct-strip" :style="{ '--digit': Number(char) + 10 }">
          <span v-for="n in Number(char) + 11" :key="n">{{ (n - 1) % 10 }}</span>
        </span>
      </span>
    </span>
  </span>
</template>
