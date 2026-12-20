## Create and select a key

In the [API platform]({{platformUrl}}), open the API key manager and select the key for the billing group you intend to use. Keep the full value in the custom provider’s credential field. Examples use this placeholder:

```text
YOUR_API_KEY
```

## Put the key in the right place

- **CC Switch in direct mode.** Set `OPENAI_API_KEY` in the [custom Codex provider](/docs/codex-app#codex-cc-switch). For [Claude Code](/docs/claude-code#claude-cc-switch), confirm the authentication field with the platform first.
- **Magpie.** Save the platform key in provider settings. Keep the local gateway credentials in [Codex App](/docs/codex-app#magpie) or [Claude Code](/docs/claude-code#magpie).
- **Cherry Studio.** Use the API key field of the OpenAI-format provider you configured. Save it before requesting the model list. [Cherry Studio setup](/integrations/cherry-studio)

## Check that the key was used

Send a short request and look for its time and model in your platform usage. If authentication fails, check the entire copied value, the enabled provider and the account’s balance. Client-managed credentials are the documented path. A raw HTTP header example requires a verified wire protocol.

> [!WARNING]
> Keep the key out of URLs, screenshots, shared code and terminal history. If a key is exposed, replace it in the API platform and update the affected client.
