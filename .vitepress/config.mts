import { defineConfig } from 'vitepress'
import navigation from '../navigation.json'
import { readFileSync } from 'node:fs'
import defaultRelease from '../release.json'
import defaultVersions from '../versions.json'

const release = process.env.BIBI_DOCS_RELEASE_FILE
  ? JSON.parse(readFileSync(process.env.BIBI_DOCS_RELEASE_FILE, 'utf8'))
  : defaultRelease
const versions: string[] = release.versions ?? defaultVersions

const archive = process.env.BIBI_DOCS_ARCHIVE === '1'
const siteBase = process.env.BIBI_DOCS_BASE ?? '/'
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(siteBase)) throw new Error('Invalid documentation base path')
const base = archive ? `${siteBase}${release.version}/` : siteBase

export default defineConfig({
  lang: 'zh-CN',
  title: 'Bibi Chat',
  description: 'Bibi Chat 官方使用文档',
  base,
  outDir: archive ? `.vitepress/dist/${release.version}` : '.vitepress/dist',
  srcExclude: ['public/**', 'README.md', 'UPSTREAM.md'],
  head: [['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }]],
  transformPageData(pageData) {
    if (pageData.relativePath === 'release.md') pageData.frontmatter.release = release
  },
  themeConfig: {
    siteTitle: 'Bibi Chat 文档',
    logo: '/logo.svg',
    nav: [
      { text: '使用指南', link: '/guide/quickstart' },
      { text: '知识与文件', link: '/knowledge/overview' },
      { text: '智能体', link: '/agents/create' },
      { text: '应用与集成', link: '/integrations/meetings' },
      { text: '管理员', link: '/admin/overview' },
      { text: release.version, items: [
        { text: '版本说明', link: '/release' },
        ...(archive ? [{ text: '返回当前文档', link: '/../', target: '_self' }] : []),
        ...versions.map((version) => ({
          text: `固定版本 ${version}`,
          link: archive
            ? (version === release.version ? '/' : `/../${version}/`)
            : (process.env.NODE_ENV !== 'production' && version === release.version ? '/' : `/${version}/`),
          target: '_self',
        })),
      ] },
    ],
    sidebar: navigation.map((group) => ({ ...group, collapsed: false })),
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: (text) => Array.from(
              new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text)
            ).filter((part) => part.isWordLike).map((part) => part.segment),
          },
        },
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详细结果',
            resetButtonTitle: '重置搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有搜索结果',
            footer: { selectText: '选择', navigateText: '导航', closeText: '关闭' },
          },
        },
      },
    },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' },
    sidebarMenuLabel: '文档目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    lastUpdated: false,
    footer: {
      message: 'Bibi Chat 官方文档',
      copyright: `文档版本 ${release.version}`,
    },
  },
})
