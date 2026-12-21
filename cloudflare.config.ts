import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'codetoken-home-v2',
    entrypoint: '.output/server/index.mjs',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    domains: ['codetoken.cloud', 'www.codetoken.cloud'],
    workersDev: false,
    previewUrls: false,
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: 'none',
    },
  },
})
