## Gateway origin

The gateway origin identifies CodeToken’s API host. The management platform also uses this host. A client may expect a host, a full base path, or an imported provider profile.

```text
{{gatewayOrigin}}
```

## Client address reference

| Client | Where the address comes from | What to enter |
| --- | --- | --- |
| [Codex](/integrations/codex) | The platform’s **Import to CCS** action | Activate the imported Codex profile in CC Switch. Keep the endpoint supplied by that profile. |
| [Cherry Studio](/integrations/cherry-studio) | The API address field of the OpenAI-format provider | Enter `{{cherryBaseUrl}}` exactly as shown. The value has no `/v1` suffix. |

## Protocol coverage

The [Codex configuration reference](https://developers.openai.com/codex/config-reference/) specifies Responses as the client’s wire protocol. [Cherry Studio’s provider reference](https://cherryai.com/docs/en/pre-basic/providers/) identifies `/v1/chat/completions` as the default chat operation for its OpenAI-compatible provider. CodeToken documents the profile and provider settings above. The clients manage their request paths and authentication.

A standalone gateway HTTP example still needs confirmation of the full URL, header, model and request body together. The same applies to Anthropic Messages, streaming and tool calls for individual models.

For a working client configuration, choose a [published integration guide](/integrations). [CodeToken’s public setup guide (Chinese)]({{guideUrl}})
