<!-- source-sha256: 1ebfcc60cbe9efcaa26eccdbed1531b498b41b19bc68fa343e82492e619fe6dc -->

## 选择配置方式 {#choose-a-method}

打开 [CC Switch](#codex-cc-switch) 为 Codex App 添加自定义供应商，或在 [Magpie](#magpie) 中新增自定义 API，通过本地网关转发。使用终端时请看 [Codex CLI 指南](/integrations/codex#setup-guide)。

## 准备账户和密钥 {#prepare-your-account}

1. 登录 [CodeToken API 平台]({{platformUrl}})，在密钥管理页创建或选择 API Key，确认余额和计费分组。
2. 核对分组支持的协议、[基础地址](/docs/base-url)和[模型 ID](/docs/supported-models)。下文以标准路径为例，分组有专用地址时请使用该地址。
3. 结束正在运行的任务，记下原服务商和模型。以下两种方式选一种，避免同时改写客户端配置。

> [!WARNING]
> `YOUR_API_KEY` 是占位符。仅在本地供应商设置中替换为真实密钥，避免将密钥写入聊天、截图或代码仓库。

## 方式一 · 在 CC Switch 新增自定义 API {#codex-cc-switch}

1. 打开 [CC Switch](https://ccswitch.io/zh/)，选择 **Codex → 添加供应商 → 自定义**。名称填 `CodeToken`，上游格式选 **OpenAI Responses**。直连需要密钥分组支持 Responses。
2. 在供应商编辑器的 **auth.json** 区域填写密钥。如果界面单独提供 API Key 输入框，直接在该框粘贴密钥即可。

```json
{
  "OPENAI_API_KEY": "YOUR_API_KEY"
}
```

在 **config.toml** 区域按下例填写。只编辑新建的供应商，保留本机其他配置。把 `model` 改为当前密钥可用的模型 ID。`model_provider` 与下方表名中的 `codetoken` 必须一致。

```toml
model_provider = "codetoken"
model = "{{model:openai-gpt-5-5}}"

[model_providers.codetoken]
name = "CodeToken"
base_url = "{{codexBaseUrl}}"
wire_api = "responses"
```

保存后进入 **Codex → 直连**，在 CodeToken 卡片上点**切换**，确认显示**使用中**。彻底退出 Codex App（macOS 按 `⌘Q`），重新打开并新建对话。[核对首次请求](#check-the-first-request)。

## 方式二 · 在 Magpie 新增自定义 API {#magpie}

1. 打开 [Magpie](https://usemagpie.ai/)，选择 **供应商 → 添加供应商 → 自定义**。
2. 名称填 `CodeToken`，在 **API Key** 栏粘贴平台密钥。根据这把密钥支持的协议填写对应的地址，未开通的字段留空。

| 自定义 API 字段 | 标准路径示例 | 填写要求 |
| --- | --- | --- |
| OpenAI 兼容 | `{{codexBaseUrl}}` | 保留一个 `/v1`，不追加 `/responses` 或 `/chat/completions`。 |
| Anthropic 兼容 | `{{claudeBaseUrl}}` | 使用基础地址，不追加 `/v1/messages`。 |

保存后展开 **CodeToken**，检查可用模型。若列表为空，先核对基础地址和分组权限。测试时直接选择 CodeToken 名下的模型，避免自动路由到其他供应商。使用期间保持 Magpie 网关运行。

### Codex App 选模型 {#codex-magpie}

在 **Agent → Codex** 点当前模型，展开 **CodeToken** 并选中目标模型。彻底退出再打开 Codex App，新建对话并检查模型选择器。登录 ChatGPT 时，原有模型可能也在列表里，请选刚才指定的服务商和模型。

## 核对首次请求 {#check-the-first-request}

1. 在新对话里发送「只回复 OK」。这次请求会消耗 Token。
2. 到 [API 平台]({{platformUrl}}) 查用量记录，核对请求时间、密钥、模型和计费分组。单凭收到 OK 无法判断用了哪个账户。
3. 如果没有对应记录，先检查服务商是否已切换、会话是否已重开。使用 Magpie 时再查看用量页里的实际供应商。请求被拒绝时，按[请求错误指南](/docs/errors)排查。批量使用前可以[估算费用](/calculator)。

## 恢复原配置 {#restore-client}

- **CC Switch** 在 **Codex** 页切回原服务商和原连接模式，彻底退出并重开 Codex App。
- **Magpie** 在对应 Agent 行选回客户端自带的模型，或用已安装的命令行工具运行 `magpie codex default`。重新打开客户端，确认原配置生效后再停用网关。

官方帮助见 CC Switch 的[添加供应商](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/2-providers/2.1-add.md)和[切换供应商](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/2-providers/2.2-switch.md)，以及 Magpie 的[快速上手](https://usemagpie.ai/docs/zh/start)和 [Codex App 设置](https://usemagpie.ai/docs/codex-models)。
