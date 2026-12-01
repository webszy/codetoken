<script setup lang="ts">
import type { NuxtError } from '#app'
import { languageTag, localizedPath, pathLocale } from '../shared/locales'
const props = defineProps<{ error: NuxtError & { url?: string } }>()
const path = props.error.url ?? useRequestURL().pathname
const locale = pathLocale(path)
const { t, loadLocaleMessages } = useI18n()
await loadLocaleMessages(locale)
const text = (key: string) => t(key, {}, { locale })
useHead({ htmlAttrs: { lang: languageTag[locale] }, title: text('errors.title'), meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const home = localizedPath('/', locale)
</script>
<template>
  <main class="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-white">
    <p class="font-mono text-[12px] tracking-[0.14em] text-sky">{{ error.statusCode || 404 }}</p>
    <h1 class="mt-4 max-w-[16ch] font-heading text-[40px] leading-[1.1] tracking-[-0.02em]">{{ text(error.statusCode === 410 ? 'errors.gone' : error.statusCode === 404 ? 'errors.unavailable' : 'errors.temporary') }}</h1>
    <a :href="home" class="mt-8 inline-flex h-12 items-center rounded-[16px] bg-white px-5 font-heading text-[14px] font-medium text-ink" @click.prevent="clearError({ redirect: home })">{{ text('errors.back') }}</a>
  </main>
</template>
