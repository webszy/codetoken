# CodeToken 官网开发原则

1. NexAgent 是唯一视觉基准。使用现有字体、Design Tokens、深色背景、蓝色渐变、卡片与公共导航。全局视觉调整需要确认。
2. 官网负责 SEO、产品展示、接入说明和成本估算。账户、充值、实际调用、密钥管理及账单均在独立 API 平台完成。
3. 所有 Get API Key 入口读取 `site.platformUrl`，值为 `https://api.codetoken.cloud`。`site.gatewayOrigin` 表示网关主机；每个客户端的地址填写方式由 `clientEndpoints` 和已核验指南决定。示例密钥统一写成 `YOUR_API_KEY`。
4. CodeToken 支持 English 和简体中文。英文无前缀，中文使用 `/zh`，HTML 语言标签为 `en`、`zh-Hans`。URL 决定语言。
5. 新增公开页面时同步评估两种语言，使用统一组件和本地化内链。每页围绕独立搜索意图编写 Title、Description 和唯一 H1，在服务端输出正文。
6. 所有业务事实来自统一注册表、Pricing Core 与状态接口。模型标识、能力、报价、倍率、端点和服务状态只维护一份。新增 Provider、Model 或 Integration 须同步维护两种语言的描述、使用说明和 SEO。
7. 只有已发布且完整的译文可以生成对等页面。缺译标记为 draft；已发布但无需索引的记录标记为 noindex。文档沿用稳定 ID、slug 与章节锚点。英文内容变动后复核中文正文、代码及源版本。
8. Canonical 指向当前语言无参数的正式 URL。Hreflang 只指向实际存在、可索引的对应内容，`x-default` 指向对应英文页。正式 sitemap 仅包含可索引的 canonical URL。
9. 开发、预览和临时域名保持 noindex。Phase 7 正式验收前不启用生产索引。所有新页面通过翻译、路由、SEO 和业务一致性审计。
10. 禁止恢复 Radar 页面、模块、导航、数据请求与 SEO 资源。现有旧 URL 迁移决定见 README。

## 当前阶段

Phase 6 已完成双语营销官网。当前路由矩阵、维护方式、迁移表、索引控制与上线依赖见 README。

- 首页、供应商页、模型页与状态中心共用 `/api/status/summary`。`/status` 按请求 SSR，实时读数只在运行时获取。每个 CodeToken Access、官方 API 与网关状态独立判断。模型目录、官方状态、网页 HTTP 200 和上游健康分均不可充当网关可用率。
- `server/services/status/` 只读取固定的公开来源。解析旧 feed 时只读 JSON，不执行脚本。提供商 ID 从原有注册表取得。官方组件按已核验的映射选取，变动时以 Unknown 降级。事件链接限定为相应官方域名，只输出允许的字段。
- 每项读数保留来源、时间、窗口、单位和缺失情况。`shared/status.ts` 管理缓存和刷新策略。失败保留真实的上次成功时间，过期数据退出当前视图。禁止用零填缺口，禁止根据事件数量反推可用率。事件显式标注原始来源。没有公开的网关历史、供应商调用样本或自有事件源时，显示缺数。
- 状态中心英文文案维护在 `app/copy/status.en.ts`，简体中文使用 `app/copy/zh.json` 的对应字段。`/status` 是 sitemap 候选，`/api/status/*` 为同源动态数据接口。中英文页面共用相同数据与缓存；仅使用已确认的公开监控来源。

- 模型和报价以 `app/data/verified-catalog.ts` 为准，`app/data/mock/` 只用于测试。通过 `app/lib/catalog.ts` 查询可发布模型和适用档位。模型网页 slug 与网关请求 ID 单独维护。区分提供商原生规格、网关文档收录和实时可用性。
- 首页、Pricing、Model 和 Calculator 共用 `CalculatorWorkspace`、`app/lib/pricing.ts` 和相同的价格快照。实际分项价优先于分项倍率、模型倍率及 Provider 默认倍率。零价有效。没有渠道价时可计算已知官方项，渠道价与节省额留空。固定配比示例仅用于该配比；对重叠、附加或非线性计费，在具备专门计算规则前设置 `calculation: 'nonlinear'`。
- 工具注册表在 `app/data/integrations.ts`。显式维护工具与模型的关联，不以供应商推断兼容范围。记录核验日期、来源、状态、独立指南 ID 与索引资格。发布物必须有可执行的客户端配置步骤。Claude Code 和 OpenAI SDK 的公开资料缺口见 README。
- 文档元数据在 `app/data/docs.ts`。正文使用仓库内 `content/{en,zh}/docs/` 与 `content/{en,zh}/integrations/` 的 Markdown。构建期编译、高亮、生成锚点和本地搜索索引。只使用受信本地文件，不在浏览器加载外部 Markdown 或执行其中的 HTML、脚本、Vue 组件。
- 发布路由由 `app/lib/publication.ts` 汇总。`getPublishedRoutes()`、`getIndexableRoutes()` 和 `getAvailableLocales()` 分别服务于访问、收录和语言切换。未知 slug、未确认接入页、草稿、筛选参数和中文占位页不进入清单。页面之间只链接有效文档与注册表实体。
- 真实请求示例需要确切的渠道、base path、鉴权、模型 ID 与协议依据。客户端默认行为不能替代网关实测。官网不接收真实密钥、不提供转发或 Playground。正式索引与 Cloudflare 生产部署在后续上线阶段配置。

## 验收

运行 `pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build`，运行 `pnpm audit:translations`，再对构建预览运行 `pnpm test:ssr`、`pnpm audit:routes`、`pnpm audit:seo` 与 `pnpm audit:business`。检查已发布路由、真正的 404、静态资源、所有内部链接与锚点、canonical 和 sitemap。在桌面和窄屏验证筛选、同模板跳转、搜索、目录、键盘可访问性、复制、计算器、控制台及 hydration。

修改译文发布规则时，在隔离构建中实际撤下一份译文，检查相关目录、原文入口、语言切换和 sitemap。修改索引规则时，用同一个索引构建检查正式 Host 和临时 Host。工作区的默认构建供本地预览。

状态变更还应验证独立数据源超时、部分结果、缓存合并、陈旧与过期、零样本、历史空档、事件归属和白名单。在 Node 和本地 Cloudflare Workers 运行生产构建，检查同源接口的实际读数、手动刷新、隐藏页暂停及离页清理。
