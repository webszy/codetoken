# CodeToken

CodeToken 营销官网的 Phase 1 预览。首页视觉以本地 NexAgent 模板为基准，迁移到 Nuxt 4。页面上的模板文案、价格、评价和指标只用于视觉开发，不是已上线的产品信息。

## 技术栈

- Nuxt 4（`app/` 目录，SSR，首页预渲染）
- Vue 3、TypeScript
- Tailwind CSS 4，设计变量在 `app/assets/css/tokens.css`
- 捕获的模板样式在 `app/assets/css/vendor.css`，保证已有 class 的视觉结果
- pnpm、ESLint、Nuxt Icon

## 本地命令

```bash
pnpm install
pnpm dev
```

开发服务器默认是 `http://localhost:3000/`。

```bash
pnpm typecheck
pnpm build
pnpm preview
```

`pnpm build` 会预渲染 `/`。以后部署到 Cloudflare Workers 时再设置 `NITRO_PRESET=cloudflare_module`，本地构建不使用该 preset。

## 本阶段范围

- 品牌名在页头、页脚和可访问名称中使用 CodeToken。
- 主按钮文案是 Get API Key，链接到 `https://api.codetoken.cloud`。
- 已移除 Sign in、Sign up 和页脚 Account 列。
- 默认 SEO 为 `noindex, nofollow`，`public/robots.txt` 禁止抓取。
- 站点配置在 `app/data/site.ts`。英文和简体中文留给后续 `@nuxtjs/i18n`，现在不生成 hreflang。

## 目录

```text
app/
  assets/css/     fonts.css、main.css、tokens.css、animations.css、vendor.css
  components/     layout、home、shared
  composables/    useHomeMotion
  data/           site、navigation、faq
  layouts/        default.vue
  lib/            home-motion.ts
  pages/          index.vue
public/
  assets/fonts/   20 个 woff2
  assets/media/   135 张图片
  favicon.svg
  robots.txt
```

首页每个 section 是独立组件。`app/pages/index.vue` 只负责组合和 SEO。
