## Choose a connection {#choose-a-method}

Use the [built-in form](#custom-api) for a direct connection. The [community plugin](#plugin) adds advanced controls. If you already manage keys and models in Magpie, use the [local gateway](#magpie). Choose one method for the first test.

Have [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) installed and note your current provider and model. In the [CodeToken API platform]({{platformUrl}}), check the protocol, base URL and [model ID](/docs/supported-models) for your key. The examples below assume an OpenAI-compatible billing group. Use your group’s URL if different.

## Use the built-in form {#custom-api}

1. Start `dsh web`. In **Settings → Models → Add model provider**, choose **Custom model API**.
2. Enter the fields below. Set one protocol per provider. To use a second protocol, create a separate provider ID.
3. Under **Models**, click **Fetch available models**, select a model and click **Update list**. If discovery is unavailable, enter an authorized model ID manually.
4. Save the provider, choose its model in the picker and [start a new session](#check-the-first-request).

| Field | Direct connection |
| --- | --- |
| Provider ID | `codetoken` in lowercase |
| Base URL | `{{harnessBaseUrl}}` with a single `/v1` |
| API protocol | OpenAI Chat Completions or OpenAI Responses, as enabled for the key |
| API key | Replace `YOUR_API_KEY` in the local credential field |

## Install the optional plugin {#plugin}

The [community model configuration plugin](https://github.com/MarvekG/deepseek-harness-model-config) adds a panel for editing model settings. Review its source and compatibility before installing it in your Web profile. The built-in form works without this plugin.

Stop the running Web server before starting it again. Run the following commands in a terminal with `dsh` available.

```shell
dsh plugin --profile web add github:MarvekG/deepseek-harness-model-config
dsh web
```

In **Settings → 模型高级配置** (advanced model configuration), add an endpoint named `CodeToken`. Use the [direct connection fields](#custom-api) above. Choose `openai-completions` for Chat Completions or `openai-responses` for Responses. Fetch or enter a model ID, review the selection, save and select that model.

## Use the Magpie gateway {#magpie}

1. On the machine running the Harness server, open [Magpie](https://usemagpie.ai/docs/start). Under **Providers → Add provider → Custom**, name the provider `CodeToken`. Enter the platform key here and set the matching OpenAI-compatible URL to `{{harnessBaseUrl}}` or your group’s URL. Save and enable a model.
2. Keep Magpie running. In **Gateway**, copy the OpenAI-compatible local address and create or select a gateway key with access to the model. The default local address is shown below. Use the port displayed by your installation.
3. In Harness, add a **Custom model API** with provider ID `magpie`. Select **OpenAI Chat Completions**, paste the local address and use the **Magpie gateway key**. Keep the CodeToken key in Magpie.
4. Fetch the models, choose the CodeToken entry and save. Keep the full ID returned by Magpie, including any provider prefix. Avoid automatic routing during verification.

```text
{{magpieLocalUrl}}
```

> [!TIP]
> Loopback points to the machine running the Harness server. If Harness runs in a container or on another machine, this address may point to a different service. Check [Magpie’s gateway instructions](https://usemagpie.ai/docs/integrate) before entering credentials.

## Verify the first request {#check-the-first-request}

Select the saved model and open a new session. Existing conversations can keep their previous model. Send “Reply only with OK” once. This consumes tokens. Check the time, key and model in [platform usage]({{platformUrl}}). With Magpie, also confirm the upstream provider in Usage.

If the request fails, check the protocol and the base URL. Remove any trailing `/chat/completions` or `/responses`. If the request reaches the wrong provider, compare the selected model ID with the gateway list. See [Harness model settings](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.md) and [request errors](/docs/errors).

## Restore your setup {#restore-client}

Select your original model and open a fresh session before stopping Magpie or removing a provider. To uninstall the optional plugin from the Web profile, run the following command.

```shell
dsh plugin --profile web remove dsh-models-config-plugin
```
