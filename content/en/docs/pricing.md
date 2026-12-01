## Read a model’s pricing tier

Start in [API pricing](/pricing) and find the model, service tier and token category used by your workload. Prices are expressed in USD per million tokens. Inspect the scope notes and official source on the row. Standard and long-context rates can apply to different sessions using the same model.

## Check the channel rate

Your API platform billing group determines the channel price. When documented, a token category may have a direct rate or its own multiplier. Input, output and cache categories can have different multipliers. A dash in a rate column means the rate is unknown or inapplicable. A displayed zero is an explicit price.

## Interpret a published mix

The published GPT example combines input, output and cached reads in fixed proportions. Its blended multiplier applies to that mix. For a different workload, enter your categories in the [calculator](/calculator) and use matching itemized rates where available. The [token usage guide](/docs/billing/token-usage) explains how to separate the counts.

## Reconcile an estimate

Check which group, model and tier handled the request on the API platform. Include any separate tool or regional charges shown there when reconciling a bill. The website’s dated price snapshot is for planning. [Gateway pricing example]({{mixSource:openai-gpt-5-5}})
