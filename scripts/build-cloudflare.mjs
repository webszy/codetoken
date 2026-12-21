import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import {
  cleanBuildOutputDir, getWorkerAssetsDir, getWorkerBundleDir, writeAssets, writeRootConfig, writeWorkerConfig,
} from '@cloudflare/build-output-utils'
import project from '../cloudflare.config.ts'

// Translate Nitro's split ES modules and public assets to the cf prebuilt format.
const root = process.cwd()
const { worker, ...settings } = project
const server = dirname(worker.entrypoint)
const mainModule = relative(server, worker.entrypoint)
const nitro = JSON.parse(await readFile('.output/nitro.json', 'utf8'))
if (nitro.preset !== 'cloudflare-module') throw new Error('Expected a Nitro cloudflare-module build')

const files = (await readdir(server, { recursive: true })).filter(file => file.endsWith('.mjs'))
if (!files.includes(mainModule)) throw new Error(`Missing Worker entrypoint: ${worker.entrypoint}`)
const modules = Object.fromEntries(files.map(file => [file.split(sep).join('/'), { type: 'esm' }]))

await cleanBuildOutputDir(root)
await writeRootConfig({ root, settings, buildContext: { isPreview: false } })
await writeWorkerConfig({ root, config: worker, manifest: { type: 'complete', mainModule, modules } })
await Promise.all(files.map(async file => {
  const target = join(getWorkerBundleDir(root), file)
  await mkdir(dirname(target), { recursive: true })
  await copyFile(join(server, file), target)
}))
await writeAssets({ root, sourceDirectory: join(root, '.output/public'), filter: path => !path.endsWith('.map') })
// Static Assets handles index.html before the SSR redirect can run.
await writeFile(join(getWorkerAssetsDir(root), '_redirects'), '/index.html / 301\n')
console.log(`Built ${worker.name} for ${worker.domains.join(', ')} (${files.length} modules)`)
