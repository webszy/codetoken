<!-- source-sha256: c85118d1297723c278ce927beb37fd0ee555d2f2f11d6bba4ebf672929cbde86 -->

## 网关主机地址 {#gateway-origin}

CodeToken 的 API 网关与管理平台共用以下主机。在 CC Switch 或 Magpie 中添加自定义供应商时，按协议选择基础地址。

```text
{{gatewayOrigin}}
```

## 客户端地址对照 {#client-address-reference}

下表以标准路径为例。请先核对密钥分组支持的协议，如有专用地址，以该分组的配置为准。

| 客户端 | 自定义供应商字段 | 填写示例 |
| --- | --- | --- |
| [Codex App](/docs/codex-app#codex-cc-switch) 和 [Codex CLI](/integrations/codex) | CC Switch 的 `base_url`，使用 Responses | `{{codexBaseUrl}}`，不追加 `/responses`。 |
| [Claude Code](/docs/claude-code#claude-cc-switch) | CC Switch 的 `ANTHROPIC_BASE_URL`，使用 Messages | `{{claudeBaseUrl}}`，不追加 `/v1/messages`。 |
| Magpie · [Codex App](/docs/codex-app#magpie) / [Claude Code](/docs/claude-code#magpie) | 只填已开通的协议 | OpenAI 兼容填 `{{codexBaseUrl}}`，Anthropic 兼容填 `{{claudeBaseUrl}}`。客户端保留 Magpie 写入的本地地址。 |
| [Cherry Studio](/integrations/cherry-studio) | OpenAI 格式服务商的 API 地址字段 | 填写 `{{cherryBaseUrl}}`，末尾不加 `/v1`。 |

## 已核验的协议范围 {#protocol-coverage}

[Codex 配置参考](https://developers.openai.com/codex/config-reference/) 说明客户端使用 Responses 协议。[Cherry Studio 服务商参考](https://cherryai.com/docs/en/pre-basic/providers/) 将 `/v1/chat/completions` 列为 OpenAI 兼容服务商的默认聊天操作。请让客户端生成请求路径并处理鉴权。

若要直接编写 HTTP 请求，还需一并核验完整 URL、鉴权头、模型和请求体。Anthropic Messages、各模型的流式输出及工具调用也需要分别核实。

查看 [客户端选择指南](/docs/getting-started#choose-a-client)或[接入指南目录](/integrations)。
