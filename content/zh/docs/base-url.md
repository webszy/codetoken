<!-- source-sha256: 871ee6d1a68af17c6e74e20657c46aa35e1d06fa1df76ff6fa6330e0c8543cce -->

## 网关主机地址 {#gateway-origin}

CodeToken 的 API 网关与管理平台使用以下主机。不同客户端需要的配置不同，有的只填主机地址，有的使用完整基础路径，Codex 则通过配置文件导入。

```text
{{gatewayOrigin}}
```

## 客户端地址对照 {#client-address-reference}

| 客户端 | 地址来源 | 配置方法 |
| --- | --- | --- |
| [Codex](/integrations/codex) | 平台的“导入到 CCS”操作 | 在 CC Switch 中激活导入的 Codex 配置，保留配置中的端点。 |
| [Cherry Studio](/integrations/cherry-studio) | OpenAI 格式服务商的 API 地址字段 | 填写 `{{cherryBaseUrl}}`，末尾不加 `/v1`。 |

## 已核验的协议范围 {#protocol-coverage}

[Codex 配置参考](https://developers.openai.com/codex/config-reference/) 说明客户端使用 Responses 协议。[Cherry Studio 服务商参考](https://cherryai.com/docs/en/pre-basic/providers/) 将 `/v1/chat/completions` 列为 OpenAI 兼容服务商的默认聊天操作。CodeToken 记录了上表中的客户端配置方式，请让客户端生成请求路径并处理鉴权。

若要直接编写 HTTP 请求，还需一并核验完整 URL、鉴权头、模型和请求体。Anthropic Messages、各模型的流式输出及工具调用也需要分别核实。

可复现的操作步骤见[接入指南目录](/integrations)和 [CodeToken 公开使用指南]({{guideUrl}})。
