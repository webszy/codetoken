## Choose a setup method {#choose-a-method}

Add a custom provider in [CC Switch](#claude-cc-switch) for a direct connection if your channel supports Anthropic Messages. For local routing or protocol conversion, add a custom API in [Magpie](#magpie).

## Prepare your account

1. Open the [CodeToken API platform]({{platformUrl}}). Create or select a key in the key manager and check your balance and billing group.
2. Confirm the group’s protocol, [base URL](/docs/base-url) and [model ID](/docs/supported-models). The examples use standard paths. Use your group’s own address if it differs.
3. Finish running tasks and note your current provider and model. Choose one method below so the tools do not overwrite each other’s settings.

> [!WARNING]
> `YOUR_API_KEY` is a placeholder. Replace it only in local provider settings. Keep keys out of chats, screenshots and repositories.

## Option 1 · Add a custom API in CC Switch {#claude-cc-switch}

1. In [CC Switch](https://ccswitch.io/), open **Claude Code → Add provider → Custom**. Name it `CodeToken` and select **Anthropic Messages** as the upstream format. Confirm that your billing group supports this protocol.
2. Configure `env` in the custom provider’s JSON editor. This example assumes bearer authentication. If your group specifies API key authentication, replace `ANTHROPIC_AUTH_TOKEN` with `ANTHROPIC_API_KEY`. Keep only one credential field.

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "{{claudeBaseUrl}}",
    "ANTHROPIC_AUTH_TOKEN": "YOUR_API_KEY"
  }
}
```

Leave `/v1/messages` off the base URL. To pin a model, add `ANTHROPIC_MODEL` to `env` using the exact ID supplied for your group. Confirm the authentication field and model ID with the platform first. A display name alone cannot identify the model.

Save, open **Claude Code → Direct**, switch to CodeToken and confirm the card is active. Start `claude` in a new terminal, check the model with `/model` and [verify the first request](#check-the-first-request).

## Option 2 · Add a custom API in Magpie {#magpie}

1. In [Magpie](https://usemagpie.ai/), choose **Providers → Add provider → Custom**.
2. Name it `CodeToken` and paste your platform key into **API Key**. Enter the address for each protocol supported by this key. Leave unsupported fields blank.

| Custom API field | Standard example | Path rules |
| --- | --- | --- |
| OpenAI compatible | `{{codexBaseUrl}}` | Include `/v1` once. Leave off `/responses` and `/chat/completions`. |
| Anthropic compatible | `{{claudeBaseUrl}}` | Use the base URL without `/v1/messages`. |

Save and expand **CodeToken**. If no models appear, check the base URL and your group’s permissions. Select a model under CodeToken directly so an automatic group cannot route your test elsewhere. Keep the Magpie gateway running.

### Pick a model in Claude Code {#claude-magpie}

In **Agents → Claude Code**, select the model under CodeToken. Let the individual tiers follow the main model for the first test. In a new terminal, run `claude` and check the selection with `/model`. Leave the local gateway address and credentials that Magpie writes in place. Your platform key belongs in the provider settings.

If you choose a GPT model, Magpie translates Claude Code’s requests. The selected GPT model still handles them. Check your platform usage for the billed model.

## Check the first request

1. Send “Reply only with OK” in a new `claude` session. This consumes tokens.
2. Open [platform usage]({{platformUrl}}) and match the time, key, model and billing group. An OK reply alone cannot tell you which account handled the request.
3. If no matching record appears, check the model with `/model` and make sure the new terminal loaded the intended settings. In Magpie, check Usage for the actual provider. See [request errors](/docs/errors) for rejected requests and [estimate costs](/calculator) before running larger tasks.

## Restore your previous setup {#restore-client}

- **CC Switch** — On the **Claude Code** page, select the original provider and connection mode. Start `claude` in a new terminal.
- **Magpie** — Select a built-in model on the client’s Agents row or run `magpie claude default` if the Magpie CLI is installed. Reopen the client and verify the original setup before stopping the gateway.

See the CC Switch manuals for [adding](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/en/2-providers/2.1-add.md) and [switching providers](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/en/2-providers/2.2-switch.md), and Magpie’s [quick start](https://usemagpie.ai/docs/start) and [Claude Code guide](https://usemagpie.ai/docs/claude-code-models).
