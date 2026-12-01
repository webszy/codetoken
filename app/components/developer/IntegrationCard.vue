<script setup lang="ts">
import { getProviders } from '~/lib/catalog'
import { hasSetupGuide, integrationPath } from '~/lib/developer-directory'
import type { Integration } from '~/types/developer'
const { toolStatuses } = useSiteCopy()
const props = defineProps<{ tool: Integration }>()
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
    <dl class="card-facts">
      <div>
        <dt>{{ $t('catalog.provider') }}</dt>
        <dd>
          {{
            suppliers.map((p) => p.name).join(', ') ||
            (tool.status === 'supported' ? $t('guides.keyModels') : $t('common.unknown'))
          }}
        </dd>
      </div>
      <div v-if="tool.compatibility">
        <dt>{{ $t('guides.compatibility') }}</dt>
        <dd>{{ tool.compatibility }}</dd>
      </div>
    </dl>
    <PublishedLink
      v-if="hasSetupGuide(tool)"
      :to="integrationPath(tool)"
      class="ct-link"
      :aria-label="$t('guides.viewName', { name: tool.name })"
    >
      {{ $t('guides.viewGuide') }}
    </PublishedLink>
    <span v-else class="ct-muted text-sm">{{ $t('guides.pending') }}</span>
  </article>
</template>
