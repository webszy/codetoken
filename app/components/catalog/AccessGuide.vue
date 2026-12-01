<script setup lang="ts">
import { integrations } from '~/data/integrations'
import { hasSetupGuide, integrationPath } from '~/lib/developer-directory'
import { gatewayAvailability } from '~/lib/catalog'
import type { Model, Provider } from '~/types/catalog'
const { providerText } = useSiteCopy()
const props = defineProps<{ provider: Provider; model?: Model }>()
const tools = computed(() => integrations.filter(t => hasSetupGuide(t) && (props.model ? t.supportedModelIds.includes(props.model.id) : t.supportedProviderIds.includes(props.provider.id))))
// Use the documented client's imported profile. Its wire path and auth header
// are managed by the client, so a raw HTTP example would be speculative.
const command = computed(() =>
  props.model && tools.value.some(t => t.id === 'codex') &&
  gatewayAvailability(props.model, props.provider) === 'available' &&
  props.model.apiModelId
    ? `codex exec --model ${props.model.apiModelId} "Explain the purpose of this repository."`
    : '',
)
</script>

<template>
  <section class="catalog-section">
    <h2>{{ $t('guides.quickStart') }}</h2>
    <p v-if="providerText[provider.id]?.access" class="ct-body">{{ providerText[provider.id].access }}</p>
    <template v-if="command">
      <ol class="guide-steps">
        <li>{{ $t('guides.createKey') }}</li>
        <li>
          {{ $t('guides.importKey') }}
          <code>YOUR_API_KEY</code>
          {{ $t('guides.replaceKey') }}
        </li>
        <li>{{ $t('guides.runCommand') }}</li>
      </ol>
      <CopyBlock :label="$t('guides.cliRequest')" :text="command" />
    </template>
    <p v-else-if="model" class="ct-muted">
      {{ $t('guides.idPending') }}
    </p>
    <div class="resource-links">
      <PublishedLink v-for="tool in tools" :key="tool.id" :to="integrationPath(tool)">{{ $t('guides.compatibleTool') }} {{ tool.name }} →</PublishedLink>
      <PublishedLink :to="tools.length ? '/docs/base-url#client-address-reference' : '/docs/base-url#protocol-coverage'">{{ $t('guides.endpoints') }}</PublishedLink>
      <PublishedLink to="/docs/supported-models">{{ $t('guides.modelAccess') }}</PublishedLink>
    </div>
  </section>
</template>
