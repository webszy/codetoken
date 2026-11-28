# CodeToken 官网开发原则

1. NexAgent 是 CodeToken 官网唯一视觉设计基准。
2. 禁止未经确认重新设计全局视觉风格。
3. 所有页面复用统一 Design Tokens 和公共组件。
4. 官网是独立 SEO 营销网站，不承担 API 平台业务。
5. 所有 Get API Key 入口统一跳转至 `https://api.codetoken.cloud`。
6. 不开发登录、注册、充值及用户后台。
7. 不使用虚构的模型价格、运行状态、客户评价及服务指标作为正式业务数据。
8. 后续所有公开业务页面需要支持英文和简体中文。
9. 保持 SSR 兼容性和 SEO 友好性。
10. 严格按照当前阶段的任务范围开发，不主动扩展需求。

## 当前阶段

Phase 1 只做首页视觉复刻和站点基础设施。首页里保留的 NexAgent 文案、价格、评价和指标是本地视觉基准，不是 CodeToken 的正式产品信息。预览版使用 `noindex`。

不要在本阶段创建 OpenAI、Anthropic、DeepSeek、Pricing、Models、Providers、Integrations、Cost Calculator、Live Status、API Documentation 或中英文业务页面。不要接入账户、支付、数据库或 API。

后续多语言预留给 `@nuxtjs/i18n`，语言为 `en` 和 `zh-CN`。页面尚不存在时，不要生成 sitemap 条目或 hreflang。

Cloudflare Workers 部署以后再设置 `NITRO_PRESET=cloudflare_module`。本地构建不强制该 preset。
