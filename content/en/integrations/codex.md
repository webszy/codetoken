## Why use CodeToken with Codex?

A custom provider lets the Codex CLI use a CodeToken platform key in a local Git repository. Requests draw on the key’s prepaid balance. Before starting a long coding session, check the model and channel assigned to the key in the platform and compare its [pricing tiers](/pricing?provider=openai).

## Prerequisites

- Install the [Codex CLI](https://developers.openai.com/codex/cli) and [CC Switch](https://www.ccswitch.io/zh/) on the computer where you work.
- Open a local Git repository in your terminal. The default `codex exec` workflow expects a Git worktree.
- Sign in to the [CodeToken API platform]({{platformUrl}}) with a funded account and a key that can access one of the listed GPT models.

## Setup guide

1. In the platform’s API key manager, create or select the key you intend to use. Look at its billing group before making a request.
2. In CC Switch choose **Codex → Add provider → Custom**. Name it `CodeToken` and enter the key in `OPENAI_API_KEY`. Use the [custom Codex example](/docs/codex-app#codex-cc-switch) for the model and `base_url`. The standard Responses base URL is `{{codexBaseUrl}}`. Use your group’s address if different.
3. Save and switch to CodeToken under **Direct**. Close any existing Codex session and open the repository in a new terminal.
4. In the terminal for your repository, run the check below with a GPT model enabled for your key. It asks for a short answer and consumes tokens.

```shell
codex exec --model {{model:openai-gpt-5-5}} "Reply with OK."
```

5. Check the response in the terminal, then open usage on the API platform. Match the request time and selected model to confirm that the intended key handled it.

> [!NOTE]
> Codex normally reads `~/.codex/config.toml` and appends `/responses` to the base URL. [Codex configuration reference](https://developers.openai.com/codex/config-reference/)

## Troubleshooting the profile

- **Codex opens the previous account.** Check that the custom provider is active, restart the client and select API-key sign-in again.
- **The model selection fails.** Compare the exact `--model` value with the model available to your key. A directory slug such as `gpt-5-5` is a website address. The CLI expects the gateway model ID.
- **The request fails after switching providers.** Check the key and prepaid balance on the platform, then use the [request diagnostics](/docs/errors) to narrow down the failure.

[Codex App custom API setup](/docs/codex-app) · [Codex non-interactive usage](https://developers.openai.com/codex/noninteractive/)
