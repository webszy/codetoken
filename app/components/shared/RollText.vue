<script setup lang="ts">
const props = defineProps<{
  text: string
}>()

const { locale } = useI18n()
const characters = computed(() => locale.value === 'zh' ? [props.text] : Array.from(props.text))

function glyph(char: string) {
  return char === ' ' ? '\u00A0' : char
}
</script>

<template>
  <span aria-hidden="true" class="relative inline-flex whitespace-pre">
    <span
      v-for="(char, index) in characters"
      :key="`${char}-${index}`"
      class="relative inline-block overflow-hidden"
    >
      <span
        class="block transition-transform duration-[520ms] ease-swing motion-reduce:transition-none group-hover/btn:-translate-y-full group-focus-visible/btn:-translate-y-full"
        :style="{ transitionDelay: `${index * 16}ms` }"
      >{{ glyph(char) }}</span>
      <span
        class="absolute left-0 top-full block transition-transform duration-[520ms] ease-swing motion-reduce:transition-none group-hover/btn:-translate-y-full group-focus-visible/btn:-translate-y-full"
        :style="{ transitionDelay: `${index * 16}ms` }"
      >{{ glyph(char) }}</span>
    </span>
  </span>
</template>
