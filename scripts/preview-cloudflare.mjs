import { join } from 'node:path'
import { readBuildOutput } from '@cloudflare/build-output-utils'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const { workers } = await readBuildOutput(process.cwd())
const { config, bundleDir, assetsDir } = workers.default
const { mainModule, modules } = config.manifest
const files = [mainModule, ...Object.keys(modules).filter(file => file !== mainModule)]
const server = new Miniflare(convertV4MiniflareOptions({
  host: '127.0.0.1',
  port: Number(process.env.PORT || 8787),
  workers: [{
    name: config.name,
    compatibilityDate: config.compatibilityDate,
    compatibilityFlags: config.compatibilityFlags,
    modulesRoot: bundleDir,
    modules: files.map(file => ({ type: 'ESModule', path: join(bundleDir, file) })),
    assets: {
      directory: assetsDir,
      routerConfig: { has_user_worker: true },
      assetConfig: { html_handling: config.assets.htmlHandling, not_found_handling: config.assets.notFoundHandling },
    },
  }],
}))
console.log(`Preview at ${await server.ready}`)
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.dispose())
