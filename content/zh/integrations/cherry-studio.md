<!-- source-sha256: 336f0720edc40a0f07e8f5403686ab7e097dc4c146b5cdebf34d6f91581b8e09 -->

## 在 Cherry Studio 中使用 CodeToken {#why-use-codetoken-with-cherry-studio}

Cherry Studio 可以获取当前 CodeToken 密钥的模型列表。在桌面客户端中选择账户可用的模型后，可根据平台分组核对调用费用。

## 准备工作 {#prerequisites}

安装 [Cherry Studio](https://www.cherry-ai.com/download)，准备好 CodeToken API Key 并确认账户有可用余额。可发现的模型取决于该密钥的权限及渠道。

## 配置步骤 {#setup-guide}

1. 在 [API 平台]({{platformUrl}})创建或选择密钥。
2. 打开**设置 → 模型服务**，选择 **OpenAI 格式**。在 API 地址栏中原样填写公开指南给出的以下地址。

```text
{{cherryBaseUrl}}
```

3. 在服务商的 API Key 字段中填写自己的密钥，替换示例中的 `YOUR_API_KEY`。保存并启用服务商。
4. 点击**获取模型**或**同步模型**，选择当前密钥返回的模型，然后在新对话中启用。
5. 发送一条简短消息，在平台用量记录中核对时间与模型。这次验证会消耗 Token。

> [!TIP]
> 地址末尾不加 `/v1` 或操作路径。Cherry Studio 的 OpenAI 兼容聊天默认使用 `/v1/chat/completions`。在主机字段保留上述地址，由客户端构造请求。该渠道的 SDK 直连、流式输出和工具调用仍需单独核验。

## 无法获取模型时 {#troubleshooting-model-discovery}

- **模型列表为空。** 检查地址中是否含空格，在本地重新填写密钥，启用服务商并再次获取列表。核对余额和模型权限。
- **列出的模型无法对话。** 检查对话中启用的服务商，以及该模型是否仍对同一密钥开放。
- **仍然获取失败。** 公开指南列出了网络连接和渠道是否支持自动获取两类可能原因。参阅[客户端配置排错](/docs/troubleshooting)。

[CodeToken 的 Cherry Studio 配置说明]({{guideUrl}}) · [Cherry Studio 模型服务配置](https://cherryai.com/docs/en/pre-basic/providers/)
