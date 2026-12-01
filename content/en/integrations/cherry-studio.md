## Why use CodeToken with Cherry Studio?

Cherry Studio can fetch a model list for your CodeToken key. This lets you select a model from your account in a desktop chat client and check its cost against your platform billing group.

## Prerequisites

Install [Cherry Studio](https://www.cherry-ai.com/download). Have a CodeToken platform key and a positive account balance ready. Model discovery depends on the models and channels available to that key.

## Setup guide

1. Create or select a key on the [API platform]({{platformUrl}}).
2. Open **Settings → Model Provider** and choose the **OpenAI format**. In the API address field, paste the following value exactly as shown in CodeToken’s Cherry Studio guide.

```text
{{cherryBaseUrl}}
```

3. Fill in the provider’s API key field with your own key in place of `YOUR_API_KEY`. Save and enable the provider.
4. Use the client’s **Get models** (or **Sync models**) action. Select a model returned for your key and choose it in a new chat.
5. Send a short message, then check its time and model in the platform usage records. This check consumes tokens.

> [!TIP]
> Paste the address without an extra `/v1` or an operation suffix. Cherry Studio documents `/v1/chat/completions` for its OpenAI-compatible chat provider. Keep the host field at the documented origin and let the client construct its request. Raw SDK calls, streaming and tool calling on this channel need separate confirmation.

## Troubleshooting model discovery

- **The model list is empty.** Check the saved address for spaces, re-enter the key locally, enable the provider and fetch the list again. Check the account balance and model permissions.
- **A listed model fails in chat.** Confirm the active provider in the chat and check whether that model is still offered to the same key.
- **Fetching still fails.** The guide identifies network connectivity and channel support for automatic model retrieval as possible causes. See [client troubleshooting](/docs/troubleshooting).

[CodeToken’s Cherry Studio instructions (Chinese)]({{guideUrl}}) · [Cherry Studio model service configuration](https://cherryai.com/docs/en/pre-basic/providers/)
