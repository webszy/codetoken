## Gateway origin

CodeToken’s API gateway and management platform share this host. When adding a custom provider in CC Switch or Magpie, choose the base URL for your protocol.

```text
{{gatewayOrigin}}
```

## Client address reference

These examples assume standard paths. Confirm the protocols enabled for your key and use your billing group’s own base URL if it differs.

| Client | Custom provider field | Example |
| --- | --- | --- |
| [Codex App](/docs/codex-app#codex-cc-switch) and [Codex CLI](/integrations/codex) | CC Switch `base_url` for Responses | `{{codexBaseUrl}}` without `/responses`. |
| [Claude Code](/docs/claude-code#claude-cc-switch) | CC Switch `ANTHROPIC_BASE_URL` for Messages | `{{claudeBaseUrl}}` without `/v1/messages`. |
| Magpie · [Codex App](/docs/codex-app#magpie) / [Claude Code](/docs/claude-code#magpie) | Only the supported protocols | Use `{{codexBaseUrl}}` for OpenAI compatible and `{{claudeBaseUrl}}` for Anthropic compatible. Keep Magpie’s local address in the client. |
| [DeepSeek Harness direct](/docs/deepseek-harness#custom-api) | Custom model API base URL | Use `{{harnessBaseUrl}}` for OpenAI-compatible protocols. |
| [DeepSeek Harness via Magpie](/docs/deepseek-harness#magpie) | Local OpenAI-compatible gateway | The same-machine default is `{{magpieLocalUrl}}`. Check the port and gateway key in Magpie. |
| [Hermes Agent](/docs/hermes-agent#custom-endpoint) | Custom endpoint API base URL | Use `{{hermesBaseUrl}}` for Chat Completions without the operation path. |
| [Cherry Studio](/integrations/cherry-studio) | The API address field of the OpenAI-format provider | Enter `{{cherryBaseUrl}}` exactly as shown. The value has no `/v1` suffix. |

## Protocol coverage

The [Codex configuration reference](https://developers.openai.com/codex/config-reference/) specifies Responses as the client’s wire protocol. [Cherry Studio’s provider reference](https://cherryai.com/docs/en/pre-basic/providers/) identifies `/v1/chat/completions` as the default chat operation for its OpenAI-compatible provider. The clients manage their request paths and authentication.

A standalone gateway HTTP example still needs confirmation of the full URL, header, model and request body together. The same applies to Anthropic Messages, streaming and tool calls for individual models.

See [how to choose a client](/docs/getting-started#choose-a-client) or browse the [integration guides](/integrations).
