<script setup lang="ts">
import type { LocationQuery } from 'vue-router'
import { getAvailableLocales, getPublication } from '~/lib/publication'
import { languageTag } from '../../../shared/locales'
const props = defineProps<{ to: string | { path: string; query?: LocationQuery; hash?: string } }>()
const { locale } = useI18n()
const targetLocale = computed(() => {
  const path = typeof props.to === 'string' ? props.to : props.to.path
  if (!path.startsWith('/') || !getPublication(path)) return locale.value
  const available = getAvailableLocales(path)
  return available.includes(locale.value) ? locale.value : available[0]
})
</script>
<template>
  <NuxtLinkLocale v-if="targetLocale" :to="to" :locale="targetLocale" :hreflang="targetLocale !== locale ? languageTag[targetLocale] : undefined">
    <slot />
    <span v-if="targetLocale !== locale">{{ targetLocale === 'en' ? $t('common.originalEnglish') : ' (简体中文)' }}</span>
  </NuxtLinkLocale>
  <span v-else><slot /></span>
</template>
