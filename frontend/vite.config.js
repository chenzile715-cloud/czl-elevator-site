import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const pages = process.env.DEPLOY_TARGET === 'github-pages'
function pagesEntrypoints() {
  let output
  return {
    name: 'github-pages-entrypoints',
    configResolved(config) { output = resolve(config.root, config.build.outDir) },
    closeBundle() {
      if (!pages) return
      for (const page of ['cases', 'services', 'contact', 'privacy']) {
        mkdirSync(resolve(output, page), { recursive: true })
        copyFileSync(resolve(output, 'index.html'), resolve(output, page, 'index.html'))
      }
      writeFileSync(resolve(output, '.nojekyll'), '')
    },
  }
}

const proxy = {
  '/api': 'http://127.0.0.1:8000',
  '/admin': 'http://127.0.0.1:8000',
  '/static': 'http://127.0.0.1:8000',
}

export default defineConfig(({ command }) => ({
  plugins: [vue(), pagesEntrypoints()],
  base: pages ? (process.env.PAGES_BASE_PATH || '/czl-elevator-site/') : command === 'build' ? '/static/frontend/' : '/',
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
}))
