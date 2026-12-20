## Cherry Studio returns an empty model list

Check the saved OpenAI-format provider, its address and the key entered in that provider’s settings. Enable the provider and fetch the list again. The guide identifies account permissions, network connectivity and channel support for discovery as possible causes. [Cherry Studio setup](/integrations/cherry-studio)

## Codex opens a previous account

- **CC Switch.** Confirm the custom CodeToken provider is active. Quit and reopen Codex App. If prompted, use API-key sign-in. [Review the custom API settings](/docs/codex-app#codex-cc-switch)
- **Magpie.** An existing sign-in can remain active. Check that the gateway is running, select the model under CodeToken in a fresh chat and [verify platform usage](/docs/codex-app#check-the-first-request).

## Claude Code still uses the previous model {#claude-code-model}

Start `claude` in a new terminal and check `/model`. In [CC Switch direct mode](/docs/claude-code#claude-cc-switch), check the provider and model ID. In [Magpie](/docs/claude-code#magpie), check whether a tier overrides the main model for Claude Code.

## Collect details for support

Record which step failed: adding a custom provider, fetching models, or sending the first request. Include the client version, model name, timestamp and any client error text. Redact the API key. If setup succeeds but the request is rejected, check [request errors](/docs/errors) and the [platform balance]({{platformUrl}}).
