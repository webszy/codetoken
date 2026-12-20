<!-- source-sha256: 4739bcd6b0e431ef90f1124339f02c7e7e9286c6a4ddba6ff3e25408685ca451 -->

## 在 Codex 中使用 CodeToken {#why-use-codetoken-with-codex}

添加自定义 API 供应商后，可以在本地 Git 仓库中使用 CodeToken API Key 运行 Codex CLI。请求从密钥的预充值余额中扣费。开始长会话前，请在平台核对密钥的模型和渠道，并查看相应[计价档位](/pricing?provider=openai)。

## 准备工作 {#prerequisites}

- 在工作电脑上安装 [Codex CLI](https://developers.openai.com/codex/cli) 和 [CC Switch](https://www.ccswitch.io/zh/)。
- 在终端中打开本地 Git 仓库，默认的 `codex exec` 工作流需要 Git 工作树。
- 登录 [CodeToken API 平台]({{platformUrl}})，确认有可用余额，且密钥可以调用指南中列出的 GPT 模型。

## 配置步骤 {#setup-guide}

1. 在 API 平台密钥管理页创建或选择密钥。发送请求前，核对该密钥的计费分组。
2. 打开 CC Switch，选择 **Codex → 添加供应商 → 自定义**，名称填 `CodeToken`。在 `OPENAI_API_KEY` 中粘贴密钥。按 [Codex 自定义 API 示例](/docs/codex-app#codex-cc-switch)填写模型和 `base_url`。标准 Responses 基础地址为 `{{codexBaseUrl}}`，专用渠道以分组配置为准。
3. 保存后在**直连**页切换到 CodeToken。退出旧的 Codex 会话，在新终端中打开仓库。
4. 在仓库所在的终端选择当前密钥有权使用的 GPT 模型，运行以下命令。验证会请求简短回复并消耗 Token。

```shell
codex exec --model {{model:openai-gpt-5-5}} "Reply with OK."
```

5. 核对终端中的回复，再到 API 平台查看用量记录。通过时间和所选模型确认请求使用了目标密钥。

> [!NOTE]
> Codex 通常从 `~/.codex/config.toml` 读取配置，客户端会在基础地址后追加 `/responses`。[Codex 配置参考](https://developers.openai.com/codex/config-reference/)

## 配置排错 {#troubleshooting-the-profile}

- **Codex 打开旧账户。** 检查自定义供应商是否已激活，重启客户端，再次选择 API Key 登录。
- **无法选择模型。** 将 `--model` 的值与密钥可用模型逐字核对。`gpt-5-5` 这样的 slug 用于网页地址，CLI 需要填写网关模型 ID。
- **切换后请求失败。** 在平台核对密钥和预充值余额，然后参照[请求排错](/docs/errors)缩小问题范围。

[Codex App 自定义 API 设置](/docs/codex-app) · [Codex 非交互模式](https://developers.openai.com/codex/noninteractive/)
