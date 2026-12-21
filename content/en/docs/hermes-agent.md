## Before you start {#prepare}

Install [Hermes Agent](https://hermesagent.com/) and note your current provider and model. In the [CodeToken API platform]({{platformUrl}}), confirm that your billing group accepts OpenAI-compatible Chat Completions. Copy the group’s base URL and an [authorized model ID](/docs/supported-models). A model’s display name may differ from its request ID.

## Add a custom endpoint in the terminal {#custom-endpoint}

Exit any active Hermes chat with `/quit`. Run this command in your terminal to add a provider.

```shell
hermes model
```

1. Select **Custom endpoint**. If asked for a name, enter `CodeToken`.
2. For **API base URL**, use the address below if your group uses standard paths. Otherwise enter the URL supplied by your group. Leave off `/chat/completions`.
3. At the **API key** prompt, paste your CodeToken key locally. For **Model name**, select or enter the exact gateway ID available to that key. If the wizard offers an API mode, select **Chat Completions** for this example.
4. Save the selection and [verify a new session](#check-the-first-request).

```text
{{hermesBaseUrl}}
```

> [!NOTE]
> Inside a conversation, `/model` switches between configured models. Use `hermes model` outside the chat to add an endpoint or enter credentials.

## Alternative configuration with YAML {#config-yaml}

For the default profile, back up `~/.hermes/config.yaml`. Merge the following fields into the existing `model` section, keeping a single section. Replace `YOUR_MODEL_ID` and adjust the URL if required. Set `CODETOKEN_API_KEY` in the environment that launches Hermes, with your platform key as its value.

```yaml
model:
  provider: custom
  base_url: "{{hermesBaseUrl}}"
  default: "YOUR_MODEL_ID"
  key_env: CODETOKEN_API_KEY
```

When using `key_env`, remove any previous inline `api_key` from this section. Keep the real key out of version control. Changing `OPENAI_BASE_URL` alone does not configure a custom provider. See the [Hermes provider guide](https://hermesagent.com/docs/integrations/providers#general-setup).

## Verify the first request {#check-the-first-request}

Start a fresh session in the same terminal.

```shell
hermes
```

Check the selected model with `/model`, then send “Reply only with OK”. This consumes tokens. Match the time, key, billing group and model against [platform usage]({{platformUrl}}).

- **Authentication failed** — Confirm that the key belongs to the group and that Hermes can read the configured environment variable.
- **Endpoint or model missing** — Check for a repeated `/v1` or an appended operation path, then confirm the exact model ID and protocol with your group.
- **No matching usage record** — Check the active profile, restart the session and follow [client troubleshooting](/docs/troubleshooting).

## Restore your setup {#restore-client}

Exit the chat. Run `hermes model` and reselect the original provider and model, or restore your saved configuration file if you edited it manually. Start a new session to confirm the switch.
