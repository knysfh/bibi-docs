import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))

for (const archive of ['0', '1']) {
  const env = { ...process.env, BIBI_DOCS_ARCHIVE: archive, NODE_ENV: 'production' }
  execFileSync(process.execPath, ['scripts/export.mjs'], { cwd, env, stdio: 'inherit' })
  execFileSync(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build'], {
    cwd, env, stdio: 'inherit',
  })
}
// Leave development exports at the root path.
execFileSync(process.execPath, ['scripts/export.mjs'], {
  cwd, env: { ...process.env, BIBI_DOCS_ARCHIVE: '0' }, stdio: 'inherit',
})
