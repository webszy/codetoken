<!-- source-sha256: 135c8e93e5ef0c338348621642da7afecd51609e736a42692e8c75fd3e8361d3 -->

## 准备账户和密钥 {#prepare-your-account}

登录 [CodeToken API 平台]({{platformUrl}})，在密钥管理页创建或选择一把 API Key。确认余额、计费分组和[可用模型 ID](/docs/supported-models)。

> [!WARNING]
> 在 CC Switch 或 Magpie 中选择“添加供应商 → 自定义”，手动填写地址和密钥。只在可信的本地工具中填写密钥，避免在聊天、工单或代码仓库中泄露。

## 选择客户端 {#choose-a-client}

按客户端选择一种配置方式即可。

- [Codex App 桌面版](/docs/codex-app) · [CC Switch 自定义 API](/docs/codex-app#codex-cc-switch) / [Magpie 本地网关](/docs/codex-app#magpie)
- [Claude Code 终端版](/docs/claude-code) · [CC Switch 自定义 API](/docs/claude-code#claude-cc-switch) / [Magpie 本地网关](/docs/claude-code#magpie)
- [Codex CLI](/integrations/codex#setup-guide) · 在本地 Git 仓库中执行命令。
- [Cherry Studio](/integrations/cherry-studio#setup-guide) · 添加服务商并获取可用模型。

## 核对首次请求 {#check-the-first-request}

发送「只回复 OK」后，打开 [API 平台]({{platformUrl}}) 的用量记录，核对请求时间、密钥、模型和计费分组。测试会消耗 Token。如果找不到记录，请先[排查客户端配置](/docs/troubleshooting)。

## 恢复原配置 {#restore-client}

根据客户端查看 [Codex App 恢复步骤](/docs/codex-app#restore-client)或 [Claude Code 恢复步骤](/docs/claude-code#restore-client)。
