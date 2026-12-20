<!-- source-sha256: 7789a976f0c6aaa34a6980342672770428c88886609280436a7bd3466db6c2aa -->

## 创建并选择密钥 {#create-and-select-a-key}

打开 [API 平台]({{platformUrl}}) 的密钥管理页，选择属于目标计费分组的密钥。将完整密钥保存在自定义供应商的密钥字段中。文档中的占位值为：

```text
YOUR_API_KEY
```

## 将密钥填入对应客户端 {#put-the-key-in-the-right-place}

- **CC Switch 直连** 在 [Codex 的自定义供应商](/docs/codex-app#codex-cc-switch)中填写 `OPENAI_API_KEY`。[Claude Code](/docs/claude-code#claude-cc-switch) 需要平台单独确认的鉴权字段。
- **Magpie** 在供应商设置中保存平台密钥。[Codex App](/docs/codex-app#magpie) 和 [Claude Code](/docs/claude-code#magpie) 均保留本地网关凭证。
- **Cherry Studio**：在已配置的 OpenAI 格式服务商中填写 API Key，保存后再获取模型列表。[Cherry Studio 配置步骤](/integrations/cherry-studio)

## 核对请求使用的密钥 {#check-that-the-key-was-used}

发送一个简短请求，然后在平台用量记录中核对时间和模型。如果鉴权失败，检查密钥是否完整、服务商是否启用，以及账户余额是否充足。公开指南核验的是客户端管理凭证的方式。直接发送 HTTP 请求所需的鉴权头仍待核验。

> [!WARNING]
> 请勿在 URL、截图、共享代码或终端历史中留下密钥。如密钥泄露，请在 API 平台更换，并更新相应客户端。
