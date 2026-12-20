<!-- source-sha256: b9719236f851b375478cd29323ed435e139cd35d6b07ca108122774b4327ef2d -->

## 查找密钥有权调用的模型 {#find-a-model-for-your-key}

[模型目录](/models)展示官方新版本和 [CodeToken 已收录的模型](/models?availability=available)。服务商官方模型 ID 不能直接当作已核验的网关请求 ID。请在 API 平台核对当前密钥和计费分组可用的模型。某个服务商已收录，并不足以确定每种客户端都能使用其整个模型系列。

## 选择请求使用的模型 ID {#choose-a-request-identifier}

模型详情中如有已核验的 **API 模型 ID**，请按该值填写。例如 [GPT-5.5 详情](/models/gpt-5-5)的网页路径与请求 ID 分别维护。Codex 指南给出的 ID 为：

```text
{{model:openai-gpt-5-5}}
```

在 Codex 的自定义供应商配置中，选择[已核验的 Codex 模型](/integrations/codex#compatible-models)。在 Cherry Studio 中，选择“获取模型”操作为当前密钥返回的条目。

## 缺少模型 ID 时怎么办 {#when-an-id-is-missing}

指南列出了 Claude 版本，但未给出确切的网关请求 ID。配置前请核对平台中当前渠道的模型选择器。[服务商目录](/providers)汇总了接入情况。客户端返回空列表时，可参阅[配置排错](/docs/troubleshooting)。
