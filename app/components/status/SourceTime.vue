<script setup lang="ts">
const { statusCopy: t } = useSiteCopy()
const { statusTime } = useSiteFormat()
defineProps<{ label: string; value?: string | null }>()
</script>
<template>
  <span class="source-time">{{ label }} <time v-if="value" :datetime="value">{{ statusTime(value) }}</time><span v-else>{{ t.timeUnknown }}</span></span>
</template>
