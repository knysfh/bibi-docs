import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (name) => readFile(join(root, name), 'utf8')
const navigation = JSON.parse(await read('navigation.json'))
const release = JSON.parse(await read('release.json'))
const versions = JSON.parse(await read('versions.json'))
const entries = navigation.flatMap((group) => group.items)
const links = new Set(entries.map((entry) => entry.link))
const directories = navigation.map((group) => group.items[0].link.split('/')[1])
const generated = new Set(['/llms.txt', '/llms-full.txt', '/release.json'])

test('all guide pages have unique navigation entries and headings', async () => {
  assert.equal(navigation.length, 5)
  assert.equal(links.size, entries.length)
  for (const { text, link } of entries) {
    const content = await read(link.slice(1) + '.md')
    assert.ok(content.startsWith('# ' + text + '\n'), link)
  }
  for (const directory of directories) {
    const files = await readdir(join(root, directory))
    for (const file of files.filter((file) => file.endsWith('.md'))) {
      assert.ok(links.has('/' + directory + '/' + file.slice(0, -3)), file)
    }
  }
})

test('all article links and image assets are local and exist', async () => {
  const paths = [...links, '/release']
  for (const link of paths) {
    const content = await read(link.slice(1) + '.md')
    // Strip fenced code examples, including the example API URLs.
    const prose = content.replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```\s*$/gm, '')
    for (const [, target] of prose.matchAll(/\]\(([^)]+)\)/g)) {
      assert.ok(target.startsWith('/'), `${link}: ${target}`)
      const path = target.split('#')[0]
      if (generated.has(path) || links.has(path) || paths.includes(path)) continue
      assert.ok((await stat(join(root, 'public', path))).isFile(), target)
    }
  }
})

test('release identifies the product and pinned upstream revisions', async () => {
  assert.match(release.version, /^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/)
  assert.ok(release.appVersion)
  assert.ok(versions.includes(release.version))
  assert.equal(new Set(versions).size, versions.length)
  for (const version of versions) assert.match(version, /^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/)
  assert.equal(Object.keys(release.sources).length, 6)
  for (const revision of [...Object.values(release.sources), release.upstreamDocs]) {
    assert.match(revision, /^[a-f\d]{40}$/)
  }
  const api = JSON.parse(await read('public/reference/agents.openapi.json'))
  assert.ok(api.openapi)
  assert.ok(api.paths['/agents'])
})
