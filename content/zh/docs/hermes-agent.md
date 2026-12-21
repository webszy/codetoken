<!-- source-sha256: bc90fae68af419233e3d5dd6405546f31dd6fe8baf619d91b2c132906eabdff5 -->

## 开始前的准备 {#prepare}

安装 [Hermes Agent](https://hermesagent.com/)，记下原来的服务商和模型。登录 [CodeToken API 平台]({{platformUrl}})，确认计费分组支持 OpenAI 兼容的 Chat Completions，复制分组的基础地址和[密钥有权使用的模型 ID](/docs/supported-models)。模型展示名可能与请求 ID 不同。

## 在终端添加自定义端点 {#custom-endpoint}

如果正在与 Hermes 对话，先输入 `/quit` 退出。回到终端运行以下命令，打开服务商配置向导。

```shell
hermes model
```

1. 选择 **Custom endpoint**。如果需要填写名称，输入 `CodeToken`。
2. 在 **API base URL** 中填写下方标准地址。若分组提供了专用地址，以该地址为准。末尾不追加 `/chat/completions`。
3. 在本地 **API key** 提示处粘贴 CodeToken 密钥。在 **Model name** 中选择或输入这把密钥可用的完整网关模型 ID。若向导提供 API 模式选项，本例选择 **Chat Completions**。
4. 保存配置并[新建会话验证](#check-the-first-request)。

```text
{{hermesBaseUrl}}
```

> [!NOTE]
> 会话里的 `/model` 只能切换已配置的模型。添加新端点或输入密钥时，请退出会话，在终端运行 `hermes model`。

## 也可以手动配置 YAML {#config-yaml}

使用默认配置时，先备份 `~/.hermes/config.yaml`。将以下字段合并到已有的 `model` 配置中，只保留一个同名配置段。替换 `YOUR_MODEL_ID`，按需修改基础地址。在启动 Hermes 的环境中设置 `CODETOKEN_API_KEY`，值为平台密钥。

```yaml
model:
  provider: custom
  base_url: "{{hermesBaseUrl}}"
  default: "YOUR_MODEL_ID"
  key_env: CODETOKEN_API_KEY
```

使用 `key_env` 时，请从该配置段中移除旧的 `api_key` 字段。避免将真实密钥提交到代码仓库。只修改 `OPENAI_BASE_URL` 无法完成自定义服务商配置。详见 [Hermes 官方服务商指南](https://hermesagent.com/docs/integrations/providers#general-setup)。

## 核对首次请求 {#check-the-first-request}

在同一个终端中启动新会话。

```shell
hermes
```

用 `/model` 检查所选模型，再发送「只回复 OK」。本次测试会消耗 Token。打开 [API 平台]({{platformUrl}}) 的用量记录，核对请求时间、密钥、计费分组和模型。

- **鉴权失败**　检查密钥所属分组，确认启动 Hermes 的进程能读取配置中指定的环境变量。
- **找不到端点或模型**　检查地址是否重复包含 `/v1` 或多写了请求路径，再核对分组支持的模型 ID 和协议。
- **用量记录不匹配**　检查当前使用的配置，重开会话后按[客户端排错指南](/docs/troubleshooting)排查。

## 恢复原配置 {#restore-client}

退出对话，运行 `hermes model` 重新选择原服务商和模型。手动编辑过配置文件时，也可以恢复之前的备份。新建会话确认切换已生效。
