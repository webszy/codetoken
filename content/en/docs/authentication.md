## Create and select a key

In the [API platform]({{platformUrl}}), open the API key manager and select the key for the billing group you intend to use. Keep the full value in the client’s credential field or the imported provider profile. Examples use this placeholder:

```text
YOUR_API_KEY
```

## Put the key in the right place

- **Codex.** Import the key’s provider profile with CC Switch and restart Codex. A previous account login can remain selected. Choose API-key sign-in for the imported provider. [Codex setup](/integrations/codex)
- **Cherry Studio.** Use the API key field of the OpenAI-format provider you configured. Save it before requesting the model list. [Cherry Studio setup](/integrations/cherry-studio)

## Check that the key was used

Send a short request and look for its time and model in your platform usage. If authentication fails, check the entire copied value, the enabled provider and the account’s balance. Client-managed credentials are the documented path. A raw HTTP header example requires a verified wire protocol.

> [!WARNING]
> Keep the key out of URLs, screenshots, shared code and terminal history. If a key is exposed, replace it in the API platform and update the affected client.
