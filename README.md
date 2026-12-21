# CodeToken Cloud

Phase 6 营销官网基于 Nuxt 4.7.0 和 `@nuxtjs/i18n` 10.7.0，支持 English 与简体中文。首页、定价、供应商、模型、工具接入、成本计算器、站内文档和系统状态中心共用现有视觉与导航。账户、密钥和实际账单由 API 平台管理。所有 Get API Key 按钮均从 `app/data/site.ts` 读取平台地址。[API 平台](https://api.codetoken.cloud)

## 本地开发与验收

项目使用 Vue 3、TypeScript、Tailwind CSS 4、pnpm 和 Node 原生测试。使用满足锁定依赖要求的 Node 版本，例如 Node 24.15+（24.x）。

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

在另一个终端运行 `pnpm test:ssr`，默认检查 `http://127.0.0.1:3000`。预览使用其他端口时可设置 `CODETOKEN_TEST_ORIGIN`。HTTP 测试遍历完整站点，核对服务端正文、内部锚点与 CTA、筛选请求、真实 404、SEO 和 sitemap。单元测试覆盖价格优先级、未知和零价、缓存、阶梯、排序、计算器、注册表校验以及示例隔离。

浏览器验收包括桌面和窄屏导航、工具与模型筛选、价格排序、复制代码及计算结果、按正文搜索文档、页内目录和翻篇、计价档位与单位切换、预选模型，以及控制台和 hydration 检查。

## Cloudflare Workers 部署

生产 Worker 为 `codetoken-home-v2`。根目录的 `cloudflare.config.ts` 管理 `codetoken.cloud`、`www.codetoken.cloud`、运行时兼容选项和静态资源路由。两个域名共用同一版本，关闭 workers.dev 和预览 URL。日常更新保留现有域名绑定，无需删除 DNS。正式索引仍关闭。

首次使用先执行 `pnpm install --frozen-lockfile`。项目已锁定 Cloudflare CLI 版本。在项目根目录运行以下命令。

```bash
pnpm exec cf auth login       # 本机首次登录
pnpm exec cf auth whoami      # 核对当前账户
pnpm run deploy:dry-run       # 重新构建并检查上传包，不发布
pnpm run deploy               # 重新构建并发布到两个域名
```

请保留 `run`，`pnpm deploy` 是 pnpm 自带的工作区命令。自动化环境通过受保护的环境变量提供 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`，不要将凭据提交到仓库。发布后检查两个域名的中英文首页、`/status` 和 `/api/status/summary`，并记录 CLI 返回的版本 ID。

`pnpm run build:cf` 按 Nitro 的 `cloudflare_module` 预设构建。`scripts/build-cloudflare.mjs` 将服务端模块和静态资源打包到 `.cloudflare/output/`，排除 source map，添加 `/index.html` 到 `/` 的 301 规则。部署脚本用 `cf deploy --prebuilt` 上传该产物。默认的 `pnpm build` 仍生成 Node 预览，两种构建会覆盖同一个 `.output/` 目录。

本地验证可运行 `pnpm run build:cf` 后执行 `pnpm run preview:cf`，用 Miniflare 在 `http://127.0.0.1:8787` 预览最近的 Workers 构建。可用 `PORT` 更改预览端口。在另一个终端运行以下验收命令。

```bash
export CODETOKEN_TEST_ORIGIN=http://127.0.0.1:8787
pnpm test:ssr
pnpm audit:routes
pnpm audit:seo
pnpm audit:business
```

## 已发布的中英文页面

| 页面 | 路径 |
| --- | --- |
| 首页、定价中心 | `/`、`/pricing` |
| 供应商目录 | `/providers` |
| 供应商详情 | `/providers/openai`、`/providers/anthropic`、`/providers/deepseek` |
| 模型目录 | `/models` |
| GPT-6.3 与 GPT-6.2 | `/models/gpt-6-3-astra`、`/models/gpt-6-2-astra`、`/models/gpt-6-2-sol` |
| GPT-6.1 与 GPT-6 | `/models/gpt-6-1-terra`、`/models/gpt-6-1-sol`、`/models/gpt-6-sol`、`/models/gpt-6-luna`、`/models/gpt-6-cyber`、`/models/gpt-6-rosalind` |
| GPT-Live 与 GPT-Image | `/models/gpt-live-1-2`、`/models/gpt-live-1-1`、`/models/gpt-image-2-6-sunburst`、`/models/gpt-image-2-6-flare` |
| Claude 5.5 与 5.2 | `/models/claude-opus-5-5`、`/models/claude-sonnet-5-5`、`/models/claude-haiku-5-5`、`/models/claude-fable-5-2`、`/models/claude-mythos-5-2` |
| 指南已收录的 GPT 模型 | `/models/gpt-5-5`、`/models/gpt-5-4` |
| 指南已收录的 Claude 模型 | `/models/claude-opus-4-8`、`/models/claude-opus-4-7`、`/models/claude-opus-4-6`、`/models/claude-sonnet-5` |
| 工具目录与指南 | `/integrations`、`/integrations/codex`、`/integrations/cherry-studio` |
| 独立成本计算器 | `/calculator` |
| 系统状态中心 | `/status` |
| 文档中心 | `/docs` |
| 入门与身份验证 | `/docs/getting-started`、`/docs/authentication` |
| 本地客户端配置 | `/docs/codex-app`、`/docs/claude-code`、`/docs/deepseek-harness`、`/docs/hermes-agent` |
| API 地址及模型选择 | `/docs/base-url`、`/docs/supported-models` |
| 计费与用量 | `/docs/billing/pricing`、`/docs/billing/token-usage` |
| 请求错误与客户端排错 | `/docs/errors`、`/docs/troubleshooting` |

表中列出全部 49 个英文 URL。每个 URL 都有对应的简体中文版本，中文首页为 `/zh`，其余路径使用 `/zh` 前缀，合计 98 个页面。首页、页头和页脚链接到 `/status`。供应商页和模型页链接到对应状态卡片。Phase 4 的接入指南、端点参考、预选计算器和计费文档继续使用已有路径。

## 数据来源与核验范围

模型快照更新至 **2026 年 12 月 20 日**，保留原有网关指南和各条报价的核验日期。`checkedAt` 表示核验日期，只有来源明确公布生效日期时才填写 `updatedAt`。

- **官方发布。** 按 [OpenAI 更新日志](https://developers.openai.com/api/docs/changelog) 和 [Claude 发布记录](https://platform.claude.com/docs/en/release-notes/overview) 收录 2026-09-20 至 2026-12-20 的 13 款 GPT 和 5 款 Claude。快照别名、行业配置和功能更新不单独计入。模型目录优先展示最近发布的版本。`/models?availability=available` 可筛选指南已收录的 6 款模型。
- **近期模型计价。** GPT-6 文本模型按单次请求是否超过 272,000 个输入 Token 分档，Haiku 5.5 的分界点为 100,000 个输入 Token。GPT-Live 按分钟报价、按秒计费。GPT-Image 分别列出文本与图像价格。两类媒体模型使用 `media` 保存分项报价，标记 `calculation: 'nonlinear'`，不参与通用文本估算。
- **网关目录。** CodeToken 的公开使用指南第六节列出 GPT-5.5、GPT-5.4、Claude Sonnet 5 和 Claude Opus 4.6、4.7、4.8。目录中的 Available 表示有文档记载的接入，具体权限由密钥和渠道决定。指南给出了两个 GPT 的模型字符串、Codex 配置流程和 Cherry Studio 的 OpenAI 格式。Claude 的确切网关 ID 和请求格式仍待确认。DeepSeek 目前显示 Availability unconfirmed，已确认可用模型数为零。[CodeToken 使用指南](https://app.notion.com/p/webszy/CodeToken-38f306e2c52f80a8b056ca46d90111ff) · [DeepSeek 官方价目](https://api-docs.deepseek.com/quick_start/pricing)
- **官方单价。** GPT-5.5 和 GPT-5.4 各有标准与长上下文档位，单次提示超过 272,000 个输入 token 会改变整段会话的官方费率。两档分别保存官方输入、输出和缓存读取单价。Claude 使用全球标准价，分别记录输入、输出、缓存读取、5 分钟和 1 小时缓存写入。模型页标明原生上下文与输出上限，并链接到对应版本的官方规格。[OpenAI 分档价表](https://developers.openai.com/api/docs/pricing.md) · [GPT-5.5](https://developers.openai.com/api/docs/models/gpt-5.5) · [GPT-5.4](https://developers.openai.com/api/docs/models/gpt-5.4) · [Anthropic 定价](https://platform.claude.com/docs/en/about-claude/pricing) · [Claude 模型规格](https://platform.claude.com/docs/en/about-claude/models/overview)
- **网关比价。** 旧版官网对 GPT-5.5 公布的示例使用 80% 输入、20% 输出、90% 输入缓存命中和 0.15× 混合倍率。使用官方标准单价重算，每百万总 token 的官方成本为 6.76 美元，示例网关成本为 1.014 美元。计算器可以按同一配比缩放总量。旧版 Claude Opus 4.8 对照使用的官方基价与 Anthropic 当前价表不一致，因此没有对应的 Claude 混合估算。[CodeToken 公开比价](https://codetoken.cloud/#pricing)
- **待补业务数据。** 平台各渠道的分项实际单价、倍率及生效日期尚未公开确认。界面使用 `—`，并说明取得密钥后在哪里查看账单。自定义用量与预算反算只使用已核实的单价。运行状态来自 `server/services/status/`。

## 新增模型或价格档位

1. 在 `app/data/verified-catalog.ts` 增加稳定 `id`、公开 `slug`、`providerId`、官方规格来源。通过 `release` 记录官方 ID、发布日期和发布记录。未取得网关指南依据时保持 `status: 'unknown'`，不填写 `listingSourceUrl`、网关能力或渠道价。`apiModelId` 单独记录已核实的网关请求标识。设置 `publish: false` 可让条目保留在快照中，等待资料齐备。
2. 在 `app/copy/catalog.en.ts` 和 `app/copy/zh.json` 以同一 ID 添加描述、实际使用场景、独立 FAQ 和 SEO。`app/lib/catalog.ts` 的查询函数统一判断发布资格。模型模板、关联推荐和 sitemap 随目录更新。
3. 用 `modelId` 关联每条报价。每个 `scopeKey` 对应一个模型、一个服务范围、一组线性单价；在 `scopeCopy` 中写清输入长度、地区、模式等适用条件。`basis: 'pending'` 允许展示已核实的官方价。采用已确认网关费率时填写 `basis: 'confirmed'` 及相应的网关计价来源。`app/data/mock/catalog.ts` 仅供回归测试使用。
4. 按计费项依次取 `effectiveOverride`、`multipliers[kind]`、模型 `multiplier`、供应商 `defaultMultiplier`。`multiplierKinds` 限定适用类别，`notApplicable` 排除不适用的类别。显式零价有效，缺价保持未知。提供商默认倍率需要独立的计费来源。
5. `app/lib/pricing.ts` 计算用量成本、预算容量、分项倍率和节省额。节省百分比以同档官方价为分母，官方价为零时没有百分比。`publishedMix` 只描述带出处的混合示例。标成同一标准可比组的报价，才参与跨行的输入倍率排序。其他档位与未知值排在已知可比结果后面。

`nuxt.config.ts` 在开发启动和构建时执行完整性校验，包括重复 ID/slug、重复请求别名、外键、定价档位、来源、数值和日期。发布模型需要有可读正文、FAQ、SEO 和来源。目录按模型去重，价格表按档位显示全部行。

## 公共组件、SSR 和国际化

- 首页 `#advantage` 使用 `app/data/verified-catalog.ts` 中 GPT-6.3 Astra 的 OpenAI Standard 价，短、长上下文分别计价，包含 30 分钟和 12 小时缓存写入。首页与详情页共用官方报价。首页另按 `homePricingEstimateMultiplier` 暂估 CodeToken 单价，仅用于该表对比。接入和正式渠道价仍待确认。[OpenAI 模型定价](https://developers.openai.com/api/docs/models/gpt-6.3-astra)
- `PageHero`、`PageBreadcrumb`、`ProviderLogo`、`ProviderCard` 和 `ModelCard` 共用 NexAgent 的字体、容器、圆角和设计变量。`PricingTable`、`TokenRateTable` 和 `CalculatorWorkspace` 同时服务首页和业务页面，`PricingSummary` 在定价页展示已核验的对比。`CatalogFilters`、`AccessGuide`、`CopyBlock`、`CatalogFaq` 支撑动态模板。
- 首页保留原有 Hero、Canvas、动效和 Section 顺序。价格页、目录页和详情页直接输出可读正文。表格补充信息可展开，窄屏可在表格内横向滚动。公共品牌资源和许可证位于 `public/assets/brands/`。
- `app/lib/publication.ts` 汇总静态页面、供应商、发布模型、已核验客户端和已发布文档。预览预渲染中英文首页和详情，Pricing、Models、Integrations、Calculator、Status 在请求时 SSR。索引模式按请求域名输出 HTML。普通内链使用 `PublishedLink` 和 Nuxt i18n，外部 API 平台和官方资料保持原地址。
- `usePageSeo` 统一生成当前语言的 Title、Description、canonical、hreflang、HTML Lang、Open Graph、Twitter Card 和 JSON-LD。每个页面使用当前语言的面包屑、Organization、WebSite 和页面信息，目录和技术文档补充与正文对应的 ItemList 或 TechArticle。
- 两种语言共享模型、价格、倍率、缓存规则、客户端端点和 `/api/status/summary`。按当前 locale 显示 USD、数字和 UTC 时间。首页与各业务页面保留 NexAgent 的设计变量和组件，中文使用系统字体回退。

## Phase 4 接入核验与发布阻塞

2026 年 12 月 2 日重新读取了营销官网、API 平台首页及其链接的公开 Notion 正文，核对了 Codex 及 Cherry Studio 官方客户端参考。核验覆盖公开操作步骤、字段和本机 `codex exec --help` 命令选项，未使用账号密钥进行付费调用。

| 工具 | 已核验范围 | 仍需资料 |
| --- | --- | --- |
| Codex | 在 CC Switch 或 Magpie 中手动新增自定义 API 供应商，填写密钥、基础地址与模型 ID。指南列出 `gpt-5.5`、`gpt-5.4`。本机 CLI 接受 `exec --model`。 | 各分组的完整 wire URL、网关鉴权头、渠道级 streaming 与 tool calling。 |
| Cherry Studio | 使用 OpenAI 格式，API Host 填 `https://api.codetoken.cloud`，在本地填密钥、同步可见模型并选择。 | 每把密钥与个别模型的映射依赖平台。目录没有静态绑定 GPT 或 Claude。 |
| Claude Code | 接入目录直接链接 `/docs/claude-code`，介绍 CC Switch 直连与 Magpie 转发。 | “已有教程”仅表示提供配置步骤。鉴权字段、协议和精确模型 ID 需按计费分组核对。 |
| DeepSeek Harness | [自定义模型 API](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.zh.md)、[可选社区插件](https://github.com/MarvekG/deepseek-harness-model-config)和 [Magpie 本地地址](https://usemagpie.ai/docs/integrate) 的配置见 `/docs/deepseek-harness`。 | 社区插件版本、分组协议与可用模型需在实际环境核对。 |
| Hermes Agent | [官方说明](https://hermesagent.com/docs/integrations/providers#general-setup)提供 `hermes model` 和 `config.yaml` 两种自定义端点配置方式，见 `/docs/hermes-agent`。 | 当前示例要求分组支持 OpenAI 兼容 Chat Completions，模型 ID 由密钥决定。 |
| Gemini、Google Antigravity | 首页与接入目录标为“尚未接入”，只链接工具官网。 | 不发布独立接入页，不绑定模型或供应商。 |

`site.platformUrl` 管理所有 Get API Key 转化，`site.gatewayOrigin` 表示网关主机，`clientEndpoints` 记录自定义 API 的标准路径示例及客户端地址。Codex 的 Responses 基础地址通常含 `/v1`，Claude Code 的 Anthropic 兼容地址使用根地址，专用分组以实际配置为准。Codex 官方参考指明 Responses 是其 wire 协议，Cherry Studio 说明 OpenAI 格式聊天默认使用 `/v1/chat/completions`。站内 `/docs/base-url` 记录已核验的客户端行为。独立的 Responses、Chat Completions、Anthropic Messages HTTP 参考仍缺完整的网关请求证据；网关级错误码、限流规则与各模型流式和工具调用能力也待补。[CodeToken 使用指南](https://app.notion.com/p/webszy/CodeToken-38f306e2c52f80a8b056ca46d90111ff) · [Codex 配置](https://developers.openai.com/codex/config-reference/) · [Codex CLI](https://developers.openai.com/codex/noninteractive/) · [Cherry Studio 客户端配置](https://cherryai.com/docs/en/pre-basic/providers/)

## 文档与接入指南维护

- `app/data/docs.ts` 维护稳定 ID、嵌套路由、分类、阅读顺序、英文元数据、核验日期与发布状态。中文元数据由 `app/copy/zh.json` 中同一 ID 提供。`app/data/integrations.ts` 维护工具身份、状态、明确的 Provider 和 Model 关联、核验来源、指南 ID 与相关文档。模型价格始终从原有 catalog 读取。
- 首页和接入目录通过 `setupDocId` 读取 Codex App、Claude Code、DeepSeek Harness 与 Hermes Agent 的本地化标题、摘要和文档路径。独立教程由 `guideId` 管理，Codex 卡片另保留 CLI 入口。仅有文档的工具使用 `documented`，无需生成重复详情页。
- 添加一篇文章时，在对应注册表登记，再在 `content/{en,zh}/docs/<id>.md` 或 `content/{en,zh}/integrations/<guideId>.md` 编写正文。使用 H2/H3、表格、列表、链接、代码围栏和 `[!NOTE]`、`[!TIP]`、`[!WARNING]` 引用块。构建器识别少量具名值，如 `{{gatewayOrigin}}`、`{{cherryBaseUrl}}`、`{{model:openai-gpt-5-5}}`。提交可复制示例前核对真实客户端字段及来源。
- `build/guide-content.ts` 和 Nuxt 模块在构建期使用 Markdown-it 与 Highlight.js。产物包含已发布正文、目录和小型全文索引，服务器运行时无需文件系统或数据库。`DocsShell`、`DocsNav`、`GuideBody`、`IntegrationCard`、`CopyBlock` 与 `CopyButton` 可用于后续同类页面。侧栏与翻篇按同一清单生成。
- 搜索覆盖标题、描述及正文。`getPublishedDocs()`、`getIndexableDocs()` 和 `getIndexableIntegrations()` 区分可访问内容与 sitemap 候选。校验 ID/slug、模型所属供应商、相关文档、核验日期、内容文件与必要章节。预览同时输出 noindex、抓取限制及 sitemap 404。

## 计算器与验收

- 四个入口共用 `CalculatorWorkspace`。支持模型与档位、Tokens/K/M、独立缓存分类、官方与渠道费用明细、预算预设、输入占比和复制结果。切换显示单位保留实际 token 数。金额在输出时统一格式化。对比条与节省额只在同一计费条件下显示。
- `/calculator?model=gpt-5-4`、`/calculator?provider=deepseek` 和 `/calculator?mode=budget&budget=20` 均可直接访问。有效模型优先于冲突的供应商参数。非法或重复参数回退，缺少可用模型时显示空状态。分享入口只读取已定义的公开参数，canonical 固定为 `/calculator`。
- 预算反算默认不使用缓存。输入和输出按互补比例计费；加权价为零单独显示，不进行除零计算。不能按单一线性档位估算的报价使用 `calculation: 'nonlinear'`。GPT 分位按每次提示及会话规则选择，单凭整月总量无法判定。GPT-5.5 标准档还可在预算模式中选用公开固定配比，按未取整的每百万 1.014 美元和 6.76 美元分别反算示例渠道及官方容量。
- 工程验收包含 Typecheck、ESLint、Node 单元测试和 Nuxt 生产构建。`pnpm test:ssr` 遍历公开页面，核对唯一元数据、锚点与互链、固定 canonical、代码 SSR、资源、真实 404 和 sitemap。桌面 1440px、窄屏 320/390px 及 768px 视口用于交互验收。Cloudflare 兼容性通过 `pnpm run build:cf` 构建及本机 Workers 运行时验收。本地默认构建使用 Node。

## Phase 5 系统状态

`/status` 在请求时 SSR。首次 HTML 包含页面介绍、来源、官方组件与已取得的事件。网关指标已暂停采集和展示。网关状态与趋势、按服务商划分的 CodeToken 调用监测、网关历史可用率和自有事件在界面标为“开发中”。已接入的官方来源缺数时仍显示未知或暂无数据。默认预览预渲染首页、Provider 和 Model 详情，这些页面在浏览器挂载后从同一个 `/api/status/summary` 更新。模型页标明供应商级口径。两种语言的状态页都具备正式 sitemap 收录资格。预览的抓取和索引行为见下文。

### 2026 年 12 月 2 日核验的数据源

| 监控层 | 已接入来源与口径 | 已知缺口和回退 |
| --- | --- | --- |
| CodeToken Gateway（暂停） | 旧首页从 `/feed-data.js` 读取 `window.CODETOKEN_FEED.sub2api.overview`。服务端仅解析 JSON 字面量。观测时间取 `sub2api.generatedAt`，缺失时取 `sub2api.fetchedAt`。[旧版公开快照](https://codetoken.cloud/feed-data.js) | `available` 表示采集成功。网关总体状态、时间可用率、完整响应延迟、历史趋势和自有故障事件均缺少公开记录。 |
| CodeToken Provider Access | 旧版只提供全站汇总。平台客户端引用的 `GET /api/v1/channel-monitors` 匿名访问返回 HTTP 401。[API 平台](https://api.codetoken.cloud) | 三家的 Access 接口值保留 unknown，页面显示“开发中”。样本数、统计窗、错误归因、模型级探测和 TTFT 分项有待公开聚合口径。 |
| OpenAI 官方 API | `api/v2/summary.json` 映射 Chat Completions `01JMXBRMFE6N2NNT7DG6XZQ6PW`、Responses `01JP8CD9JR3HR6Y7G4Q75N4DVW`。独立 Atom 列表提供事件影响组件，近期事件 JSON 补起止时间。[组件](https://status.openai.com/api/v2/summary.json) · [Atom](https://status.openai.com/feed.atom) · [近期事件](https://status.openai.com/api/v2/incidents.json) | 本次 summary 缺少 `incidents`，`incidents/unresolved.json` 返回 404。Atom 是滚动窗口。仅收录有明确组件映射的事件。`page.updated_at` 单独标为来源更新时间。 |
| Anthropic 官方 API | 只映射 Claude API (api.anthropic.com) `k8w3r06qmzrp`。summary 提供当前事件和计划维护，近期事件 JSON 提供历史。按事件组件 ID 或更新里的 `affected_components.code` 匹配。[组件与维护](https://status.claude.com/api/v2/summary.json) · [近期事件](https://status.claude.com/api/v2/incidents.json) | Claude Code、claude.ai、Console 和云平台组件均有独立服务范围。 |
| DeepSeek 官方 API | 官方页面在 V4 Pro API、V4.1 Flash API 名称旁发布当前状态图标。适配器核对准确的组件名称、图标与官方状态颜色映射。页面实际引用 `/api/status-page/6410630422455/summary/active`、`summary/structure`、`change/list`，提供当前事件、窗口可用率、影响区间和事件时间。[官方页面](https://status.deepseek.com/) · [活跃事件 JSON](https://status.deepseek.com/api/status-page/6410630422455/summary/active) · [官方 Atom](https://status.deepseek.com/feed.atom?lang=en) | 通用 `api/v2/summary.json` 返回 404。官方 Atom 可读。组件标识变化时保留有时限的旧快照，再回退 Unknown。JSON 中明确的组件变化也可单独提供读数。空事件列表无法建立组件状态。 |

以下为保留的网关解析规则。网关请求数按旧站标注为监控以来累计值。`total_tokens` 和 `today_tokens` 分别展示，保留来源 K/M/B/T 缩写的近似精度。成功率和错误率由来源的 0–1 比值转换为百分比。无请求样本或孤立的零样本边界比值显示 No Data。QPS、TPS 和平均 TTFT 用原始单位 req/s、tok/s 和 ms。实时均值的统计窗口长度、当日 Token 的时区以及三项系统负载的时间跨度都未公开。CPU、内存和上游健康分按原始值展示。健康分不参与网关或供应商状态判断。

**恢复网关指标。** `shared/status.ts` 中的 `statusPolicy.gateway.enabled` 默认为 `false`。此时服务端不请求 `/feed-data.js`，聚合接口保留空指标和空来源，页面隐藏对应卡片与来源链接。恢复前先确认发布地址和采样时间，必要时更新 `gatewayFeedUrl`，再启用开关、更新测试预期并重新构建。

### 聚合、刷新与历史

- 公开接口 `GET /api/status/summary` 一次返回版本、生成时间、网关、提供商的 Access 与 Official、按来源拆分的事件及可用性记录。每个来源分别记录尝试时间、最近成功获取时间、实际观测或上游更新时间和新鲜度。类型见 `app/types/status.ts`，运行时校验及显示函数见 `app/lib/status.ts`。SSR 和客户端共用同一份协议。
- 服务端按 Provider 注册表并行执行固定来源适配器，每个请求独立超时 4.5 秒，响应正文上限 1 MiB，拒绝重定向。仅投影白名单数据与规范化官方链接。访客 URL、请求头和 Cookie 不参与构造上游请求。事件标题使用 Vue 文本转义。每个事件视图最多返回 50 条。测试样本只在 `tests/status.test.mjs`。
- `shared/status.ts` 集中管理时间策略。网关启用后 TTL 45 秒，官方 TTL 5 分钟。实例内合并在途请求。Workers 额外用本地 Cache API 缓存公开聚合响应 30 秒。不同机房和冷启动实例各自维护源快照。获取失败时保留原时间并立即标记 Stale。15 分钟后按年龄标记 Stale，1 小时后撤下过期当前值。网关还检查发布者的实际采样时间。官方的最后变更日期与当前读取时间分别展示。
- 页面可见时每 60 秒刷新。手动刷新使用相同服务端缓存，页面隐藏时暂停，卸载时清理计时器及请求。浏览器失去同源连接后也会执行过期策略。历史筛选、刷新和 Tooltip 均在当前页面完成。
- 当前可用的时间历史来自 DeepSeek 官方两个 API 组件，查询范围为最近 30 个 UTC 日历日，末日截至采集时刻。百分比采用官方 `component_uptimes`，每日条显示该日实际报告过的最严重区间，无区间标为 No Data。支持鼠标、触摸及方向键查看。CodeToken 自有事件尚在开发中，不参与官方事件完整性判断。事件标注原始来源并按来源、供应商及原始 ID 去重。历史支持 All、CodeToken 和三家厂商筛选。
- `app/copy/status.en.ts` 汇集状态与新鲜度、网关和指标名称、单位和时间窗、事件处理阶段、空态、刷新、来源说明、标题及 SEO。枚举、Provider ID 和数据接口均与语言无关。日期与数字接受 locale，时间固定 UTC。Phase 6 已通过对应字段提供简体中文，官方事件保留来源标题。

### Phase 5 验收记录

2026 年 12 月 2 日，Typecheck、ESLint、43 个单元测试、Node 生产构建和 `cloudflare_module` 构建通过。Node 和本地 workerd 各通过 9 项 HTTP/SSR 测试，覆盖 27 个公开页面。Chrome 检查了 27 页的 hydration、1440/768/390/320px 布局，以及刷新、标签页可见性、离页清理、事件筛选和历史条的键盘操作。网关正常而官方异常、官方正常而 Access 异常、超时、部分结果、无样本和历史缺口均有隔离测试。

Node 实际读到了网关和三家厂商。该机的 workerd 能读取网关、OpenAI、Anthropic 并命中 Cache API，直连 DeepSeek 返回 `Network connection lost`，对应区域显示 Unknown / Unavailable。在独立 workerd 中回放同日从官方取得的响应，两个 API 组件、3 条相关历史事件及两组影响区间均解析成功。生产机房到 DeepSeek 的网络连通性仍待上线环境核验。

## Phase 6 国际化与发布

英文无前缀，简体中文使用 `/zh`，语言标签分别为 `en` 和 `zh-Hans`。`prefix_except_default` 配合 `detectBrowserLanguage: false`，URL 决定 SSR 和客户端的语言。语言菜单在桌面及移动端均可使用。切换保持详情 slug、筛选、已填写的计算器数据和可用锚点。独立计算器的分享链接记录公开参数，包括模型、档位、模式、单位、缓存量、预算及配比。

| 内容 | 英文 | 简体中文 | 发布依据 |
| --- | ---: | ---: | --- |
| 首页、定价、服务商目录、模型目录、工具目录、计算器、文档目录、状态中心 | 8 | 8 | 静态页面清单 |
| 服务商详情 | 3 | 3 | OpenAI、Anthropic、DeepSeek 的实质介绍及已核验接入范围 |
| 模型详情 | 24 | 24 | 统一模型注册表、来源和本地化正文 |
| 接入教程 | 2 | 2 | Codex CLI、Cherry Studio 的独立配置指南 |
| 技术文档 | 12 | 12 | 已发布的 Document ID 和 Markdown 正文 |
| **合计** | **49** | **49** | **98 个独立 URL** |

- `i18n/locales/{en,zh}.json` 管理带命名空间的界面消息，涵盖交互反馈、筛选、错误和无障碍标签。`app/copy/en.ts` 汇集已有英文编辑资源，`app/copy/zh.json` 保存对应中文资源。每种语言有 **231 个界面消息键和 672 个结构化字符串字段**。后者包括标题、描述、FAQ、步骤和单位。构建检查键、动态参数与发布模型的内容完整性。
- 文档和接入教程按语言、文章分别生成异步模块。文档搜索仅加载当前语言的索引。中文 Markdown 首行记录所依据英文文件的 `source-sha256`，使用 `{#stable-id}` 保留对等章节锚点。英文修改后先核对译文，再用 `shasum -a 256 content/en/docs/<id>.md` 更新对应标记。构建逐篇校验指纹、章节与可执行代码块。当前两种语言各有 12 篇文档和 2 篇教程。
- 动态记录支持 `locales: { zh: 'draft' }` 和 `locales: { zh: 'noindex' }`。草稿译文排除在路由、搜索、翻页、语言切换和 hreflang 之外。已发布的 noindex 正文可以访问，但不进入语言替代链接或 sitemap。新内容默认要求完整双语资源，缺失关键内容或文档译文过期将阻止构建。切换器对缺译项显示不可用；已有内链需要指向原文时标注语言。
- 页面通过 `getAvailableLocales()` 与 `getPublishedRoutes()` 取得实际语言覆盖，`getIndexableRoutes()` 和 `getSitemapEntries()` 决定正式 sitemap。短暂故障与运行指标不影响收录。每个 canonical 指向当前语言的无参数、无尾斜杠 URL。可索引内容在两种页面中互引 `en`、`zh-Hans`，`x-default` 指向同一英文页面。预览 head 中这些绝对地址均属于正式域名，便于上线前验收。
- `og:url` 与 canonical 一致，OG 区域为 `en_US` 或 `zh_CN`。旧版 `/og-image.png` 展示了未限定工作负载的节省比例和缺少完整渠道验证的请求示例。该地址现在返回由项目现有 CodeToken 标识导出的 512×512 PNG，供两种语言共用。

### 环境索引控制

| 构建与请求 | HTML robots | robots.txt | sitemap.xml |
| --- | --- | --- | --- |
| 本地开发、默认预览构建 | `noindex, nofollow` | `Disallow: /` | 404 |
| `SEO_INDEXING_ENABLED=true` 的构建，访问临时域名 | `noindex, nofollow` | `Disallow: /` | 404 |
| 同一构建，访问 `codetoken.cloud` | 内容具备索引资格时 `index, follow` | 开放官网，排除 `/api/`，声明 sitemap | 仅当前可索引的 canonical URL |

`SEO_INDEXING_ENABLED` 默认为 `false`，Phase 7 验收后再在正式构建显式设置。索引构建使用请求时 SSR，避免同一份预渲染 HTML 在正式和预览域名间串用。预览 HTML 可直接读取 noindex；动态响应另有 `X-Robots-Tag`。运营方可在预览环境配置访问控制。Sitemap 不收录 API、查询参数、退役 URL、草稿或缺译，不使用构建时间充当 `lastmod`。

### 旧站 URL 迁移表

2026 年 12 月 2 日核对旧站首页 HTML、导航、资源和 HTTP 响应。旧首页声明 canonical `https://codetoken.cloud`、`index, follow`，语言为 `en`。旧 robots、`/sitemap.xml`、`/sitemap-index.xml` 和 `/sitemap-0.xml` 均返回 404。实际历史收录还可由站点所有者通过 Search Console 或访问日志核对。

| 旧 URL | 新 URL | 处理 | 依据 |
| --- | --- | --- | --- |
| `/` | `/` | 保留 200 | 同一官网入口 |
| `/index.html` | `/` | 301 | 旧地址返回与首页相同的 HTML 和 canonical |
| `/#pricing`、`/#features`、`/#status` | 对应首页区块 | 保留锚点 | 价格、功能及状态内容仍在首页，另可从区块进入详情 |
| `/#docs` | 首页网关地址卡片 | 保留锚点 | 原锚点位于首页 API 地址卡片 |
| `/#radar` | — | 退役首页区块 | URL 片段不会随 HTTP 请求传入服务端。首页保留 200，移除 Radar 模块、导航及请求 |
| `/radar`、`/radar/` | — | 410 Gone | 旧站两个路径均为 404，新站明确标记退役 |
| `/pricing`、`/models`、`/status`、`/docs` | 同路径 | 新增 200 | 旧站抽查为 404，新站提供实质正文 |
| `/logo.svg` | `/favicon.svg` | 301 | 旧首页引用的品牌标识映射到当前标识 |
| `/og-image.png` | `/og-image.png` | 保留图片地址 | 旧分享图成功返回 PNG，替换为当前品牌图 |
| `/robots.txt`、`/sitemap.xml` | 同路径 | 按环境响应 | 新站提供正式抓取控制及可索引 URL 清单 |
| `/feed-data.js` | 运营方持续发布的监控源 | 恢复采集前核对路由或切换源地址 | 网关指标暂停期间不依赖旧站发布器 |
| 其他无对应内容的路径 | — | 404 | 保留真实缺页响应 |

### 重复执行验收

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm audit:translations
pnpm build
pnpm preview
```

另开终端，向本机预览运行以下检查。`CODETOKEN_TEST_ORIGIN` 可覆盖默认地址 `http://127.0.0.1:3000`。

```bash
pnpm test:ssr
pnpm audit:routes
pnpm audit:seo
pnpm audit:business
```

要验收收录模式，在隔离目录使用 `SEO_INDEXING_ENABLED=true` 构建、启动本机服务，再为三个 HTTP 审计设置 `CODETOKEN_AUDIT_MODE=indexable`。审计连接 `CODETOKEN_TEST_ORIGIN`，使用正式站 Host 和两个临时 Host，验证同一构建的不同响应。本机 Cloudflare 兼容性验证使用 `NITRO_PRESET=cloudflare_module`、Workers Static Assets 及 `nodejs_compat`。日常部署见上方 Cloudflare Workers 部署说明。

### Phase 6 验收记录

2026 年 12 月 2 日，使用同一份发布内容分别构建默认 Node 预览和本地 Cloudflare Workers 索引模式。域名切换与正式索引启用属于 Phase 7。

| 检查 | 实际结果 |
| --- | --- |
| 工程与构建 | Typecheck、ESLint、48 项单元测试全部通过。Node 与 `cloudflare_module` 均构建成功。构建日志有 DevTools `addCustomTab` 和 `css.devSourcemap` 的依赖弃用提示。 |
| 翻译审计 | 每种语言 229 个 UI 消息键、499 个结构化文案字段。8 篇文档和 2 篇接入指南的译文指纹、章节锚点和可执行示例全部匹配。 |
| 路由审计 | 两个运行时分别验证了 54 个页面和 3,040 条内部链接，包括片段、语言切换、两个 301 旧址、无效 slug 的 404 和 Radar 的 410。 |
| SEO 审计 | 54 个页面分别具有唯一 H1、独立标题与描述、当前语言 canonical、互引 hreflang、OG 和 JSON-LD。正式 Host 的模拟 sitemap 含 54 个 URL，两个临时 Host 的 sitemap 返回 404。 |
| 业务审计 | 两种语言的价格、倍率、模型能力、上下文和输出上限、接入示例、状态来源及 API Key 地址一致。5 组计算器输入均得到相同的数值结果。 |
| SSR | Node 与本地 workerd 各通过 9 项 HTTP/SSR 测试，覆盖首屏正文、动态路由、缓存接口、静态资源和索引控制。 |
| Chrome | 全部 54 个页面完成 hydration。独立计算器的分享、重置和双向切换通过，首页、定价页、模型页的嵌入计算器也保留输入与金额。文档搜索、翻页、事件筛选、状态缓存复用和移动导航通过。 |
| 中文布局 | 检查了 1440、1024、768、390、320px 宽度。另在 1440px 和 390px 分别采样中文首页、定价页和端点文档的首屏布局偏移，六次测量的最大值为 0.0006。 |

隔离副本另撤下了一个服务商、一款模型、一篇接入指南和一篇文档的中文译文，并将另一篇中文文档设为 `noindex`。四个缺译 URL 全部返回 404，英文页禁用中文切换，相关目录与文章显示带语言标记的英文原文链接。`noindex` 文档返回 200。该副本的正式 sitemap 从 54 个 URL 减为 49 个。当时验收的正式内容有完整的 27 对页面。

### Phase 7 切换前

1. 确认正式域名、TLS、预览域名访问控制和回滚版本；在实际 Workers 环境复核重定向、404/410、HTML、图片、sitemap 以及临时 Host 的 noindex。
2. 核验目标机房到各官方状态源的连通性。若恢复网关指标，确认旧 `/feed-data.js` 的持续发布地址。为 GPT-5.5 历史比价保留可追溯来源；旧首页地址切换后会指向新站。
3. 按平台最新依据复核模型收录、渠道分项价及计费分组。DeepSeek 网关接入、Claude 的精确网关 ID、Claude Code 各分组的接入细节仍待核验。已发布页面如实说明这些限制。
4. 由站点所有者核对历史热门 URL 与本文迁移表，完成正式域名验收后再开启索引并提交 sitemap。
