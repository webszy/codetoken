<script setup lang="ts">
import { getProviders } from '~/lib/catalog'
import type { PageLink } from '~/lib/seo'
import type { Integration } from '~/types/developer'
const { toolStatuses } = useSiteCopy()
const props = defineProps<{ tool: Integration & { guides: PageLink[] } }>()
const suppliers = computed(() => getProviders().filter((p) => props.tool.supportedProviderIds.includes(p.id)))
</script>
<template>
  <article class="ct-card catalog-card integration-card">
    <div class="card-top">
      <span class="provider-mark">
        <img :src="tool.logo" alt="" class="ct-brand" width="28" height="28" >
      </span>
      <span class="availability" :data-status="tool.status">{{ toolStatuses[tool.status] }}</span>
    </div>
    <div>
      <h3>{{ tool.name }}</h3>
      <p v-if="tool.description" class="ct-body">{{ tool.description }}</p>
    </div>
    <dl v-if="tool.status !== 'unavailable'" class="card-facts">
      <div>
        <dt>{{ $t('catalog.provider') }}</dt>
        <dd>
          {{
            suppliers.map((p) => p.name).join(', ') ||
            (tool.status === 'supported' || tool.status === 'documented' ? $t('guides.keyModels') : $t('common.unknown'))
          }}
        </dd>
      </div>
      <div v-if="tool.compatibility">
        <dt>{{ $t('guides.compatibility') }}</dt>
        <dd>{{ tool.compatibility }}</dd>
      </div>
    </dl>
    <ToolGuideLinks v-if="tool.guides.length" :guides="tool.guides" :name="tool.name" />
    <a v-else-if="tool.status === 'unavailable'" class="ct-link mt-auto" :href="tool.websiteUrl" rel="external noopener">
      {{ tool.name }} {{ $t('common.website') }} ↗
    </a>
    <span v-else class="ct-muted text-sm">{{ $t('guides.pending') }}</span>
  </article>
</template>
