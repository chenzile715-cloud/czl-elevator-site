import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', 'dist-pages'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, DEPLOY_TARGET: 'github-pages', VITE_STATIC_SITE: 'true' },
})
process.exit(result.status ?? 1)
