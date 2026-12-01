<script setup lang="ts">
import { calculatorFields } from '~/lib/calculator'
import { getAvailableLocales } from '~/lib/publication'
import { languageTag, locales, type SiteLocale } from '../../../shared/locales'
const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const draft = useState<{ path: string; query: Record<string, string> } | null>('calculator-switch-query', () => null)
const switchPath = useSwitchLocalePath()
const available = computed(() => getAvailableLocales(route.path))
const names = { en: 'English', zh: '简体中文' }
const open = ref(false)
const root = ref<HTMLElement>()
const toggle = ref<HTMLButtonElement>()
const ready = ref(false)
onMounted(() => { ready.value = true; document.addEventListener('pointerdown', outside) })
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
watch(() => route.fullPath, () => { open.value = false })
function outside(e: Event) { if (!root.value?.contains(e.target as Node)) open.value = false }
function destination(lang: SiteLocale) {
  // A fragment is only known to the browser. Add it after hydration when it names a real section.
  let path = switchPath(lang).split('#')[0]!
  if (lang !== locale.value && draft.value?.path === route.path) {
    const query = Object.fromEntries(Object.entries(route.query).filter(([key]) => !calculatorFields.some(field => field === key)))
    path = router.resolve({ path: path.split('?')[0], query: { ...query, ...draft.value.query } }).fullPath
  }
  if (!ready.value || !route.hash) return path
  try { return document.getElementById(decodeURIComponent(route.hash.slice(1))) ? path + route.hash : path } catch { return path }
}
</script>
<template>
  <div ref="root" class="relative" @keydown.esc="open = false; toggle?.focus()" @focusout="!root?.contains($event.relatedTarget as Node) && (open = false)">
    <button ref="toggle" class="lang-toggle" type="button" :aria-expanded="open" aria-controls="language-options" :aria-label="`${$t('nav.language')} · ${names[locale]}`" @click="open = !open">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      {{ names[locale] }} <span aria-hidden="true">⌄</span>
    </button>
    <ul v-show="open" id="language-options" class="models-dropdown lang-popover">
      <li v-for="l in locales" :key="l">
        <NuxtLink v-if="available.includes(l)" :to="destination(l)" :lang="languageTag[l]" :hreflang="languageTag[l]" :aria-current="l === locale ? 'true' : undefined" @click="open = false">{{ names[l] }}</NuxtLink>
        <span v-else aria-disabled="true">{{ names[l] }} · {{ $t('nav.languageUnavailable') }}</span>
      </li>
    </ul>
  </div>
</template>
