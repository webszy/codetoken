<!-- source-sha256: d00f3f6adcc569be089f10410c86db1ae5bf217a948e8a8813f5ecd8399420af -->

## 阅读模型计价档位 {#read-a-model-s-pricing-tier}

在 [API 定价](/pricing)中找到对应模型、服务档位和 Token 类别。价格单位为美元 / 百万 Token。展开该行可查看适用条件与官方来源。即使使用同一模型，不同会话也可能分别适用标准和长上下文价格。

## 核对渠道费率 {#check-the-channel-rate}

API 平台计费分组决定渠道价格。已公开的分项报价可能采用直接单价或单独倍率，输入、输出和缓存的倍率也可能不同。“—”表示单价未知或该项不适用；零表示已明确的零价。

## 理解公开配比 {#interpret-a-published-mix}

公开的 GPT 比价使用固定的输入、输出和缓存命中配比。混合倍率仅适用于该配比。若用量构成不同，可在[计算器](/calculator)中分别填写，使用已有的对应分项报价。分类方法见 [Token 用量统计](/docs/billing/token-usage)。

## 对照实际账单 {#reconcile-an-estimate}

在 API 平台查看处理请求的分组、模型与档位，对账时还应计入平台列出的工具费或区域附加费。官网价格按标注日期核验，适合预算规划。[渠道公开比价示例]({{mixSource:openai-gpt-5-5}})
