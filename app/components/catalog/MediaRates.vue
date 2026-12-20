<script setup lang="ts">
import type { ModelPricing } from '~/types/pricing'
const props = defineProps<{ media: NonNullable<ModelPricing['media']>; compact?: boolean }>()
const { mediaLabels, scopeCopy } = useSiteCopy()
const { formatUsd } = useSiteFormat()
const rates = computed(() => {
  const { media } = props
  if (media.kind === 'live') {
    return [
      { label: mediaLabels.audio, value: media.audio },
      ...(media.video == null ? [] : [{ label: mediaLabels.video, value: media.video }]),
      { label: mediaLabels.standby, value: media.standby },
    ]
  }
  return [
    { label: mediaLabels.imageInput, value: media.imageInput },
    { label: mediaLabels.imageOutput, value: media.imageOutput },
    { label: mediaLabels.cachedImage, value: media.cachedImage },
    { label: mediaLabels.textInput, value: media.textInput },
    { label: mediaLabels.cachedText, value: media.cachedText },
  ]
})
</script>

<template>
  <dl class="card-facts">
    <div v-for="rate in compact ? rates.slice(0, 2) : rates" :key="rate.label">
      <dt>{{ rate.label }}</dt>
      <dd>{{ formatUsd(rate.value) }}</dd>
    </div>
  </dl>
  <small v-if="compact" class="ct-muted">{{ scopeCopy[media.kind]?.label }}</small>
</template>
