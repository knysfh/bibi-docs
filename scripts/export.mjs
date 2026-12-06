import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicDir = join(root, 'public')
const readJson = async (name) => JSON.parse(await readFile(join(root, name), 'utf8'))
const release = process.env.BIBI_DOCS_RELEASE_FILE
  ? JSON.parse(await readFile(process.env.BIBI_DOCS_RELEASE_FILE, 'utf8'))
  : await readJson('release.json')
const navigation = await readJson('navigation.json')
const siteBase = process.env.BIBI_DOCS_BASE ?? '/'
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(siteBase)) throw new Error('Invalid documentation base path')
const base = process.env.BIBI_DOCS_ARCHIVE === '1' ? `${siteBase}${release.version}/` : siteBase
const index = ['# Bibi Chat', '', `> 中文使用手册，版本 ${release.version}。`]
const full = [`# Bibi Chat 使用文档 · ${release.version}`]
const hash = createHash('sha256')

for (const { text, items } of navigation) {
  index.push('', `## ${text}`, '')
  for (const { text: title, link } of items) {
    const filename = `${link.slice(1)}.md`
    const content = await readFile(join(root, filename), 'utf8')
    hash.update(filename).update('\0').update(content).update('\0')
    const output = join(publicDir, 'markdown', filename)
    await mkdir(join(output, '..'), { recursive: true })
    // Keep local document and asset links within the selected release.
    const archived = content.replace(/\]\(\/(?!\/)/g, `](${base}`)
    await writeFile(output, archived)
    index.push(`- [${title}](markdown/${filename})`)
    full.push(archived.trim())
  }
}
index.push('', '## 参考', '', '- [OpenAPI](reference/agents.openapi.json)',
  '- [完整文档](llms-full.txt)', '- [版本清单](release.json)')
let docsCommit = null
try {
  docsCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
} catch {
  // A new or exported source tree may not have a Git commit yet.
}
if (release.docsCommit) {
  if (docsCommit !== release.docsCommit || execFileSync('git', ['status', '--porcelain'], {
    cwd: root, encoding: 'utf8',
  }).trim()) {
    throw new Error('The documentation checkout must match the clean product release source')
  }
}
const docsContentSha256 = hash.digest('hex')
await writeFile(join(publicDir, 'llms.txt'), index.join('\n') + '\n')
await writeFile(join(publicDir, 'llms-full.txt'), full.join('\n\n---\n\n') + '\n')
await writeFile(join(publicDir, 'release.json'), JSON.stringify({ ...release, docsCommit, docsContentSha256 }, null, 2) + '\n')
