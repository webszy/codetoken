<script setup lang="ts">
const props = withDefaults(
  defineProps<{ text: string; label: string; caption?: string; disabled?: boolean }>(),
  { caption: undefined },
)
const { t } = useI18n()
const feedback = ref('')
const manual = ref<HTMLTextAreaElement>()
const needsSelection = ref(false)
watch(
  () => props.text,
  () => {
    feedback.value = ''
    needsSelection.value = false
  },
)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    feedback.value = t('common.copied')
    needsSelection.value = false
  } catch {
    needsSelection.value = true
    await nextTick()
    manual.value?.focus()
    manual.value?.select()
    feedback.value = t('common.manualCopy')
  }
}
</script>
<template>
  <div class="copy-action">
    <button type="button" class="ct-link text-sm" :disabled="disabled" :aria-label="label" @click="copy">
      {{ caption ?? $t('common.copy') }}
    </button>
    <span role="status" class="text-xs text-sky">{{ feedback }}</span>
    <textarea
      v-if="needsSelection"
      ref="manual"
      class="ct-control"
      readonly
      :aria-label="$t('common.copyText')"
      :value="text"
    />
  </div>
</template>
