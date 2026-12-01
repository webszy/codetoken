<!-- source-sha256: aaa4b5684d9e8472372b00ef3548d98b83c0970d2b3c237f5397d96f8d86e058 -->

## 准备账户和密钥 {#prepare-your-account}

登录 [CodeToken API 平台]({{platformUrl}})，检查可用余额，在密钥管理页创建 API Key。将其用于编程工具或桌面客户端。请求用量计入该密钥所属的平台分组。

## 选择客户端 {#choose-a-client}

| 使用场景 | 对应指南 |
| --- | --- |
| 在本地 Git 仓库中工作 | [通过 CC Switch 导入 Codex 配置](/integrations/codex) |
| 在桌面聊天客户端中选择模型 | [配置 Cherry Studio 并获取模型](/integrations/cherry-studio) |

跟随所选指南完成一次请求。[接入指南目录](/integrations)标明了哪些工具已有核验过的配置步骤。

## 核对首次请求 {#check-the-first-request}

1. 在已配置的客户端中发送一个简短提示。
2. 打开 API 平台用量记录，核对请求时间与模型。
3. 扩大用量前，确认计费分组和 Token 类别。可用[费用计算器](/calculator)估算预算。

> [!TIP]
> 如果请求失败，先核对 [API Key](/docs/authentication) 和[客户端网关地址](/docs/base-url)。
