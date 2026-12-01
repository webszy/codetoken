<script setup lang="ts">
import { modelsNav } from '~/data/navigation'
const open = ref(false)
const root = ref<HTMLElement>()
const toggle = ref<HTMLButtonElement>()
const route = useRoute()
watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
function outside(event: Event) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) open.value = false
}
function escape() {
  if (open.value) {
    open.value = false
    toggle.value?.focus()
  }
}
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <div
    ref="root"
    class="relative flex items-center"
    @keydown.esc="escape"
    @focusout="!root?.contains($event.relatedTarget as Node) && (open = false)"
  >
    <PublishedLink to="/models" class="py-2 pl-3 font-heading">{{ $t('nav.models') }}</PublishedLink>
    <button
      ref="toggle"
      type="button"
      :aria-label="$t('nav.browseModels')"
      aria-controls="models-dropdown"
      :aria-expanded="open"
      class="models-toggle"
      @click="open = !open"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="m2 4 4 4 4-4" stroke="currentColor" stroke-width="1.5" />
      </svg>
    </button>
    <ul v-show="open" id="models-dropdown" class="models-dropdown">
      <li v-for="item in modelsNav" :key="item.href">
        <PublishedLink :to="item.href" @click="open = false">{{ item.key ? $t(item.key) : item.name }}</PublishedLink>
      </li>
    </ul>
  </div>
</template>
