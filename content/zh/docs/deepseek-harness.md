<!-- source-sha256: 7d38cd6ae3294484c1a5b6fe7aabec0b9f194fce430fafd420416da834d616d0 -->

## 选择接入方式 {#choose-a-method}

直连可以用[内置表单](#custom-api)。需要调整模型参数时，可选装[社区插件](#plugin)。如果已经在 Magpie 管理密钥和模型，直接使用 [Magpie 本地网关](#magpie)。首次验证时选一种方式即可。

先安装 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)，记下原来的服务商和模型。在 [CodeToken API 平台]({{platformUrl}}) 核对当前密钥分组支持的协议、基础地址和[模型 ID](/docs/supported-models)。以下示例适用于支持 OpenAI 兼容协议的分组，有专用地址时以分组配置为准。

## 用内置表单直连 {#custom-api}

1. 运行 `dsh web`，在 **设置 → 模型 → 添加模型提供商** 中选择 **自定义模型 API**。
2. 按下表填写。每个提供商只选一种协议。要使用第二种协议，请另建一个提供商 ID。
3. 在 **模型** 一栏点击 **获取可用模型**，勾选目标模型后点击 **更新列表**。如果端点不提供模型列表，可以手动填写密钥有权使用的模型 ID。
4. 保存提供商，在模型选择器中选中对应模型，[新建会话验证](#check-the-first-request)。

| 字段 | 直连时填写的值 |
| --- | --- |
| Provider ID | 使用小写的 `codetoken` |
| 基础 URL | `{{harnessBaseUrl}}`，只保留一个 `/v1` |
| API 协议 | 按密钥分组选择 OpenAI Chat Completions 或 OpenAI Responses |
| API Key | 在本地凭据栏将 `YOUR_API_KEY` 替换为平台密钥 |

## 可选安装社区插件 {#plugin}

[社区模型配置插件](https://github.com/MarvekG/deepseek-harness-model-config) 提供模型参数编辑面板。安装前请核对插件源码与当前 Harness 版本的兼容性。使用内置表单可跳过这一步。

如果 Web 服务已经启动，先停止该服务。在可以运行 `dsh` 的终端中执行以下命令，为 Web 配置安装插件并启动服务。

```shell
dsh plugin --profile web add github:MarvekG/deepseek-harness-model-config
dsh web
```

打开 **设置 → 模型高级配置**，新增名为 `CodeToken` 的端点，按[直连表格](#custom-api)填写地址和密钥。Chat Completions 对应 `openai-completions`，Responses 对应 `openai-responses`。拉取或手动填写模型 ID，核对后保存并选用该模型。

## 接入 Magpie 本地网关 {#magpie}

1. 在运行 Harness 服务的机器上打开 [Magpie](https://usemagpie.ai/docs/zh/start)。选择 **供应商 → 添加供应商 → 自定义**，名称填 `CodeToken`。在这里填写平台密钥，对应的 OpenAI 兼容地址填 `{{harnessBaseUrl}}` 或分组专用地址。保存并启用目标模型。
2. 保持 Magpie 运行。在 **网关** 页复制 OpenAI 兼容的本地地址，创建或选择有权访问该模型的网关密钥。下方给出默认本地地址，端口以本机显示为准。
3. 回到 Harness，添加 **自定义模型 API**，Provider ID 填 `magpie`，协议选择 **OpenAI Chat Completions**。粘贴本地地址，凭据栏填写 **Magpie 网关密钥**。CodeToken 平台密钥只保存在 Magpie 中。
4. 获取可用模型，选择 CodeToken 名下的模型并保存。保留 Magpie 返回的完整 ID，包括可能存在的供应商前缀。首次验证时避开自动路由。

```text
{{magpieLocalUrl}}
```

> [!TIP]
> 回环地址指向运行 Harness 服务的机器。若 Harness 在容器或另一台机器上运行，这个地址可能指向其他服务。填写凭据前先核对 [Magpie 网关说明](https://usemagpie.ai/docs/integrate)。

## 核对首次请求 {#check-the-first-request}

选中刚保存的模型后新建会话，旧会话可能继续使用原模型。发送一次「只回复 OK」，这次测试会消耗 Token。在 [API 平台]({{platformUrl}}) 的用量记录里核对时间、密钥和模型。使用 Magpie 时，还要在其用量页确认实际供应商。

请求失败时，检查协议和基础地址，去掉末尾多余的 `/chat/completions` 或 `/responses`。如果请求发给了其他供应商，核对所选模型 ID 与网关列表是否一致。可查阅 [Harness 模型配置说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.zh.md)和[请求错误指南](/docs/errors)。

## 恢复原配置 {#restore-client}

切回原模型，打开新会话确认生效，再停止 Magpie 或移除提供商。如需卸载 Web 配置中的可选插件，执行以下命令。

```shell
dsh plugin --profile web remove dsh-models-config-plugin
```
