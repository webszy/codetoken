<!-- source-sha256: 94e4ba09b080bec01e89d1d8bf1cf9f0c508cef33198bcc16fe0e86344021ea1 -->

## 选择配置方式 {#choose-a-method}

渠道支持 Anthropic Messages 时，可以在 [CC Switch](#claude-cc-switch) 中添加自定义供应商直连。要通过本地网关转发或转换协议，请在 [Magpie](#magpie) 中新增自定义 API。

## 准备账户和密钥 {#prepare-your-account}

1. 登录 [CodeToken API 平台]({{platformUrl}})，在密钥管理页创建或选择 API Key，确认余额和计费分组。
2. 核对分组支持的协议、[基础地址](/docs/base-url)和[模型 ID](/docs/supported-models)。下文以标准路径为例，分组有专用地址时请使用该地址。
3. 结束正在运行的任务，记下原服务商和模型。以下两种方式选一种，避免同时改写客户端配置。

> [!WARNING]
> `YOUR_API_KEY` 是占位符。仅在本地供应商设置中替换为真实密钥，避免将密钥写入聊天、截图或代码仓库。

## 方式一 · 在 CC Switch 新增自定义 API {#claude-cc-switch}

1. 打开 [CC Switch](https://ccswitch.io/zh/)，选择 **Claude Code → 添加供应商 → 自定义**，名称填 `CodeToken`。上游格式选 **Anthropic Messages**。请确认当前分组支持该协议。
2. 在自定义供应商的 JSON 编辑器中配置 `env`。下例适用于使用 Bearer Token 的分组。如果平台指定 API Key 鉴权，将 `ANTHROPIC_AUTH_TOKEN` 改为 `ANTHROPIC_API_KEY`，只保留一个鉴权字段。

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "{{claudeBaseUrl}}",
    "ANTHROPIC_AUTH_TOKEN": "YOUR_API_KEY"
  }
}
```

基础地址末尾不加 `/v1/messages`。如需指定模型，在 `env` 中增加 `ANTHROPIC_MODEL`，填入分组提供的精确模型 ID。请先向平台确认该分组的鉴权字段和模型 ID，不能从网页展示名推断。

保存后进入 **Claude Code → 直连**，切换到 CodeToken，确认卡片显示**使用中**。打开新终端，运行 `claude`，输入 `/model` 检查模型，再[核对首次请求](#check-the-first-request)。

## 方式二 · 在 Magpie 新增自定义 API {#magpie}

1. 打开 [Magpie](https://usemagpie.ai/)，选择 **供应商 → 添加供应商 → 自定义**。
2. 名称填 `CodeToken`，在 **API Key** 栏粘贴平台密钥。根据这把密钥支持的协议填写对应的地址，未开通的字段留空。

| 自定义 API 字段 | 标准路径示例 | 填写要求 |
| --- | --- | --- |
| OpenAI 兼容 | `{{codexBaseUrl}}` | 保留一个 `/v1`，不追加 `/responses` 或 `/chat/completions`。 |
| Anthropic 兼容 | `{{claudeBaseUrl}}` | 使用基础地址，不追加 `/v1/messages`。 |

保存后展开 **CodeToken**，检查可用模型。若列表为空，先核对基础地址和分组权限。测试时直接选择 CodeToken 名下的模型，避免自动路由到其他供应商。使用期间保持 Magpie 网关运行。

### Claude Code 选模型 {#claude-magpie}

在 **Agent → Claude Code** 选择 CodeToken 下的目标模型。首次测试先让各模型档位跟随主模型。打开新终端，运行 `claude`，用 `/model` 检查当前选择。Magpie 会写入本地网关地址和本地凭证，保留这些值，平台密钥只填在供应商设置里。

如果选择的是 GPT 模型，Magpie 会转换 Claude Code 的请求格式。实际调用的仍是所选 GPT 模型，费用按平台用量记录核对。

## 核对首次请求 {#check-the-first-request}

1. 在新的 `claude` 会话中发送「只回复 OK」。这次请求会消耗 Token。
2. 到 [API 平台]({{platformUrl}}) 查用量记录，核对请求时间、密钥、模型和计费分组。单凭收到 OK 无法判断用了哪个账户。
3. 如果没有对应记录，用 `/model` 核对模型，确认新终端载入了目标配置。使用 Magpie 时再查看用量页里的实际供应商。请求被拒绝时，按[请求错误指南](/docs/errors)排查。批量使用前可以[估算费用](/calculator)。

## 恢复原配置 {#restore-client}

- **CC Switch** 在 **Claude Code** 页切回原服务商和原连接模式，在新终端重新启动 `claude`。
- **Magpie** 在对应 Agent 行选回客户端自带的模型，或用已安装的命令行工具运行 `magpie claude default`。重新打开客户端，确认原配置生效后再停用网关。

官方帮助见 CC Switch 的[添加供应商](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/2-providers/2.1-add.md)和[切换供应商](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/2-providers/2.2-switch.md)，以及 Magpie 的[快速上手](https://usemagpie.ai/docs/zh/start)和 [Claude Code 设置](https://usemagpie.ai/docs/claude-code-models)。
