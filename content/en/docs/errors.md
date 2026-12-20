## A request is rejected

Use the symptom shown by your client to choose a first check. The public guide documents these checks without a gateway HTTP error-code mapping.

| Symptom | First check |
| --- | --- |
| Authentication fails | Check the credential and active provider in the tool that manages your key. See [authentication](/docs/authentication). |
| Insufficient balance | Inspect the account balance and billing group in the API platform. |
| Model unavailable | Check the exact model ID and the models permitted for the key. See [model access](/docs/supported-models). |
| Connection fails | Check network access and the [address expected by the client](/docs/base-url). |

## Recheck after a change

Save or enable the configuration and restart the client when required by its guide. Test with one short request. If the model list cannot be fetched or Codex continues to use another account, follow [client setup troubleshooting](/docs/troubleshooting).

## Contact support

When contacting support, include the client, selected model, request time and error text. Remove keys and other credentials from screenshots and logs first.
