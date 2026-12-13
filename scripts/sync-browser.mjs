import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, '../bibi-browser-extension')
const { version } = JSON.parse(await readFile(join(source, 'package.json'), 'utf8'))
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Invalid extension version')
const filename = `bibi-browser-extension-${version}.zip`
const path = join(source, 'dist-zip', filename)
const manifest = JSON.parse(execFileSync('unzip', ['-p', path, 'manifest.json'], { encoding: 'utf8' }))
if (manifest.version !== version || manifest.manifest_version !== 3) throw new Error('Rebuild the extension ZIP')
const contents = await readFile(path)
const sha256 = createHash('sha256').update(contents).digest('hex')
const page = join(root, 'integrations/browser.md')
const guide = await readFile(page, 'utf8')
const block = /<!-- browser-download -->[\s\S]*?<!-- end-browser-download -->/
if (!block.test(guide)) throw new Error('Browser download section missing')
const download = `<!-- browser-download -->
**[下载 Bibi Browser ${version}（ZIP）](/downloads/${filename})**

适用于 Chrome ${manifest.minimum_chrome_version} 及以上版本，以及使用相应 Chromium 内核的 Brave。

::: details 查看安装包的 SHA-256 校验值

\`\`\`text
${sha256}
\`\`\`
:::
<!-- end-browser-download -->`
await mkdir(join(root, 'public/downloads'), { recursive: true })
await writeFile(join(root, 'public/downloads', filename), contents)
await writeFile(page, guide.replace(block, download))
console.log(filename, sha256)
