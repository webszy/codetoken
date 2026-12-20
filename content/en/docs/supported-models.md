## Find a model for your key

The [model directory](/models) includes official releases and [models listed by CodeToken](/models?availability=available). A provider’s native model ID alone does not confirm a gateway request ID. Check the API platform for the releases available to your key and billing group. A provider listing alone does not establish that a particular client can use every model in the family.

## Choose a request identifier

Use the **API model ID** on a model page when one is documented. For example, the [GPT-5.5 model page](/models/gpt-5-5) has a website slug and a separate request ID. The documented Codex ID is:

```text
{{model:openai-gpt-5-5}}
```

For a custom Codex provider, select a [confirmed Codex model](/integrations/codex#compatible-models). In Cherry Studio, choose an entry returned by **Get models** for your key.

## When an ID is missing

The guide names Claude releases without exact gateway request IDs. Consult the platform’s selector for your channel before configuring a client. See [all providers](/providers) for catalog coverage and [client troubleshooting](/docs/troubleshooting) if the client returns an empty model list.
