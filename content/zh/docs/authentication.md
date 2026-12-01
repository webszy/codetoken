<!-- source-sha256: fb2bee67a7ee70c95cd5e5c4a45d32b2c4b38e41daaf190d36322c6dfca7ed9a -->

## 创建并选择密钥 {#create-and-select-a-key}

打开 [API 平台]({{platformUrl}}) 的密钥管理页，选择属于目标计费分组的密钥。将完整密钥保存在客户端的凭证字段或导入的服务商配置中。文档中的占位值为：

```text
YOUR_API_KEY
```

## 将密钥填入对应客户端 {#put-the-key-in-the-right-place}

- **Codex**：使用 CC Switch 导入密钥对应的配置，重启 Codex。如果仍在使用之前登录的账户，请为导入的服务商选择 API Key 登录。[Codex 配置步骤](/integrations/codex)
- **Cherry Studio**：在已配置的 OpenAI 格式服务商中填写 API Key，保存后再获取模型列表。[Cherry Studio 配置步骤](/integrations/cherry-studio)

## 核对请求使用的密钥 {#check-that-the-key-was-used}

发送一个简短请求，然后在平台用量记录中核对时间和模型。如果鉴权失败，检查密钥是否完整、服务商是否启用，以及账户余额是否充足。公开指南核验的是客户端管理凭证的方式。直接发送 HTTP 请求所需的鉴权头仍待核验。

> [!WARNING]
> 请勿在 URL、截图、共享代码或终端历史中留下密钥。如密钥泄露，请在 API 平台更换，并更新相应客户端。
