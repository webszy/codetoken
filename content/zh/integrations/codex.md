<!-- source-sha256: bbd5dc61510979b67e522ed9e6844843cea9975d65673e75a3255d9235d6919a -->

## 在 Codex 中使用 CodeToken {#why-use-codetoken-with-codex}

导入服务商配置后，可以在本地 Git 仓库中使用 CodeToken API Key 运行 Codex CLI。请求从密钥的预充值余额中扣费。开始长会话前，请在平台核对密钥的模型和渠道，并查看相应[计价档位](/pricing?provider=openai)。

## 准备工作 {#prerequisites}

- 在工作电脑上安装 [Codex CLI](https://developers.openai.com/codex/cli) 和 [CC Switch](https://www.ccswitch.io/zh/)。
- 在终端中打开本地 Git 仓库，默认的 `codex exec` 工作流需要 Git 工作树。
- 登录 [CodeToken API 平台]({{platformUrl}})，确认有可用余额，且密钥可以调用指南中列出的 GPT 模型。

## 配置步骤 {#setup-guide}

1. 在 API 平台密钥管理页创建或选择密钥。发送请求前，核对该密钥的计费分组。
2. 在密钥的操作栏点击**导入到 CCS**（`导入到CCS`），允许浏览器打开 CC Switch，再激活导入的 Codex 配置。
3. 重启 Codex。如果仍使用以前登录的账户，请退出该会话，选择 API Key 登录，填写同一平台记录对应的密钥。
4. 在仓库所在的终端选择当前密钥有权使用的 GPT 模型，运行以下命令。验证会请求简短回复并消耗 Token。

```shell
codex exec --model {{model:openai-gpt-5-5}} "Reply with OK."
```

5. 核对终端中的回复，再到 API 平台查看用量记录。通过时间和所选模型确认请求使用了目标密钥。

> [!NOTE]
> CC Switch 通过导入配置提供端点和凭证。Codex 通常从 `~/.codex/config.toml` 读取用户配置，使用 Responses 协议。请保留导入配置中的基础路径和鉴权设置。CodeToken 指南尚未公布原始 HTTP 请求，也未逐个确认模型的流式输出与工具调用。[Codex 配置参考](https://developers.openai.com/codex/config-reference/)

## 配置排错 {#troubleshooting-the-profile}

- **Codex 打开旧账户。** 检查导入配置是否已激活，重启客户端，再次选择 API Key 登录。
- **无法选择模型。** 将 `--model` 的值与密钥可用模型逐字核对。`gpt-5-5` 这样的 slug 用于网页地址，CLI 需要填写网关模型 ID。
- **导入后请求失败。** 在平台核对密钥和预充值余额，然后参照[请求排错](/docs/errors)缩小问题范围。

[CodeToken 的导入说明]({{guideUrl}}) · [Codex 非交互模式](https://developers.openai.com/codex/noninteractive/)
