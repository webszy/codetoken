<!-- source-sha256: ee31bc70e1d791736ffb4c346e32e3f3fed27b93f731eec4882fc0e6bec9e5ee -->

## 请求被拒绝时检查什么 {#a-request-is-rejected}

先根据客户端显示的错误选择排查方向。公开指南提供了以下检查方法，尚未公布网关 HTTP 错误码与原因的对应表。

| 现象 | 首先检查 |
| --- | --- |
| 鉴权失败 | 在本地客户端重新填写完整密钥，核对当前配置。参阅[身份验证](/docs/authentication)。 |
| 余额不足 | 在 API 平台检查余额和计费分组。 |
| 模型不可用 | 核对模型 ID 与密钥允许使用的模型。参阅[模型接入](/docs/supported-models)。 |
| 连接失败 | 检查网络以及[客户端需要的地址](/docs/base-url)。 |

## 修改后重新验证 {#recheck-after-a-change}

保存或启用配置，按客户端指南要求重启，再发一个简短请求。如果仍无法获取模型，或 Codex 仍在使用其他账户，请参阅[客户端配置排错](/docs/troubleshooting)。

## 联系支持 {#contact-support}

记录客户端、所选模型、请求时间与完整错误提示。分享截图和日志前请移除凭证。支持渠道见 [CodeToken 公开使用指南]({{guideUrl}})。
