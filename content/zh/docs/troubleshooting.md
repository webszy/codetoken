<!-- source-sha256: 9ab1a9fce80088b2253c9b9c92a59270d40ffdc52b749c77a29aa28baef613ef -->

## Cherry Studio 返回空模型列表 {#cherry-studio-returns-an-empty-model-list}

检查保存的 OpenAI 格式服务商、API 地址和密钥。启用服务商后重新获取模型。账户权限、网络连接和渠道是否支持自动获取都可能影响结果。[Cherry Studio 接入指南](/integrations/cherry-studio)

## Codex 打开了之前的账户 {#codex-opens-a-previous-account}

- **CC Switch** 确认目标卡片显示“使用中”，彻底退出并重开 Codex App。如果应用提示登录，选择 API Key。[检查自定义 API 设置](/docs/codex-app#codex-cc-switch)
- **Magpie** 保留原登录也可能正常。检查网关是否运行，在新会话中选中 CodeToken 名下的模型，再[核对平台用量](/docs/codex-app#check-the-first-request)。

## Claude Code 仍在使用原模型 {#claude-code-model}

在新终端运行 `claude`，输入 `/model` 检查当前模型。使用 [CC Switch 直连](/docs/claude-code#claude-cc-switch)时，核对供应商和模型 ID。使用 [Magpie](/docs/claude-code#magpie) 时，检查 Claude Code 对应的模型档位是否覆盖了主模型。

## 整理排错信息 {#collect-details-for-support}

记录出错步骤，例如添加自定义供应商、获取模型或发送首次请求。提供客户端版本、模型名、时间和原始报错，隐去 API Key。如果配置已成功但请求被拒绝，可继续检查[请求错误](/docs/errors)和[平台余额]({{platformUrl}})。
