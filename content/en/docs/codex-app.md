## Choose a setup method {#choose-a-method}

Add a custom provider for Codex App in [CC Switch](#codex-cc-switch) or set up a custom API in [Magpie](#magpie) to use a local gateway. For terminal use, see the [Codex CLI guide](/integrations/codex#setup-guide).

## Prepare your account

1. Open the [CodeToken API platform]({{platformUrl}}). Create or select a key in the key manager and check your balance and billing group.
2. Confirm the group’s protocol, [base URL](/docs/base-url) and [model ID](/docs/supported-models). The examples use standard paths. Use your group’s own address if it differs.
3. Finish running tasks and note your current provider and model. Choose one method below so the tools do not overwrite each other’s settings.

> [!WARNING]
> `YOUR_API_KEY` is a placeholder. Replace it only in local provider settings. Keep keys out of chats, screenshots and repositories.

## Option 1 · Add a custom API in CC Switch {#codex-cc-switch}

1. In [CC Switch](https://ccswitch.io/), open **Codex → Add provider → Custom**. Name it `CodeToken` and choose **OpenAI Responses** as the upstream format. Direct mode requires Responses support for your billing group.
2. Enter your key in the provider editor’s **auth.json** section. If you see a separate API Key field, paste the key there instead.

```json
{
  "OPENAI_API_KEY": "YOUR_API_KEY"
}
```

In **config.toml**, use the example below for the new provider only. Leave other local settings intact. Set `model` to an ID available to your key. The `model_provider` value must match `codetoken` in the table name.

```toml
model_provider = "codetoken"
model = "{{model:openai-gpt-5-5}}"

[model_providers.codetoken]
name = "CodeToken"
base_url = "{{codexBaseUrl}}"
wire_api = "responses"
```

Save, open **Codex → Direct** and click **Switch** on CodeToken. Confirm the card is active. Quit Codex App completely (`⌘Q` on macOS), reopen it and start a new chat to [check the first request](#check-the-first-request).

## Option 2 · Add a custom API in Magpie {#magpie}

1. In [Magpie](https://usemagpie.ai/), choose **Providers → Add provider → Custom**.
2. Name it `CodeToken` and paste your platform key into **API Key**. Enter the address for each protocol supported by this key. Leave unsupported fields blank.

| Custom API field | Standard example | Path rules |
| --- | --- | --- |
| OpenAI compatible | `{{codexBaseUrl}}` | Include `/v1` once. Leave off `/responses` and `/chat/completions`. |
| Anthropic compatible | `{{claudeBaseUrl}}` | Use the base URL without `/v1/messages`. |

Save and expand **CodeToken**. If no models appear, check the base URL and your group’s permissions. Select a model under CodeToken directly so an automatic group cannot route your test elsewhere. Keep the Magpie gateway running.

### Pick a model in Codex App {#codex-magpie}

In **Agents → Codex**, click the current model, expand **CodeToken** and choose your model. Quit and reopen Codex App, start a new chat and check the model picker. If you’re signed in to ChatGPT, the list can include your account’s own models too. Check the provider as well as the model.

## Check the first request

1. Send “Reply only with OK” in a new chat. This consumes tokens.
2. Open [platform usage]({{platformUrl}}) and match the time, key, model and billing group. An OK reply alone cannot tell you which account handled the request.
3. If no matching record appears, check the active provider and start a fresh session. In Magpie, check Usage for the actual provider. See [request errors](/docs/errors) for rejected requests and [estimate costs](/calculator) before running larger tasks.

## Restore your previous setup {#restore-client}

- **CC Switch** — On the **Codex** page, select the original provider and connection mode. Quit and reopen Codex App.
- **Magpie** — Select a built-in model on the client’s Agents row or run `magpie codex default` if the Magpie CLI is installed. Reopen the client and verify the original setup before stopping the gateway.

See the CC Switch manuals for [adding](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/en/2-providers/2.1-add.md) and [switching providers](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/en/2-providers/2.2-switch.md), and Magpie’s [quick start](https://usemagpie.ai/docs/start) and [Codex App guide](https://usemagpie.ai/docs/codex-models).
