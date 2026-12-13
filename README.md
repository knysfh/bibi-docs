# Bibi Docs

独立的 Bibi Chat 官方产品使用文档站，采用 VitePress。文档与应用源码版本通过 release.json 对应，内容、截图、搜索索引和 OpenAPI 均随站点静态发布。

## 本地开发

```bash
npm ci
npm run dev -- --port 4173
```

## 构建与验收

```bash
npm test
npm run build
npm run preview
```

发布目录为 `.vitepress/dist/`。根路径为当前版本，`/<version>/` 保存本次版本的独立静态站点。站点无需 Bibi Chat API 或外部搜索服务。维护者也可单独使用固定版本目录。

部署到已有站点的子路径时，例如 `/docs/`，通过 `BIBI_DOCS_BASE=/docs/ npm run build` 构建，并将静态目录映射到相同路径。独立域名部署使用默认根路径。

## 内容维护与版本发布

使用指南按用户任务组织，管理配置和接入代码分别放在管理员手册与开发者章节。示例和截图使用虚构数据，避免出现真实账号、客户名称、供应商配置和内部验收记录。替换截图时同步移出不再引用的旧图，`public/` 下的文件都会随站点发布。

1. 在对应目录维护 Markdown，并同步 navigation.json 的目录配置。
2. 从实际产品版本采集截图、更新本地 OpenAPI。产品发布时由 `bibi-chat/deploy/releases/release.mjs docs` 生成版本与源码元数据，使用 `BIBI_DOCS_RELEASE_FILE` 指定该 JSON 后构建文档。仓库内 release.json、versions.json 是开发默认值。
3. 运行测试和构建，确保根站点及固定版本站点均可使用。
4. 使用产品交付包中的 `publish-docs.sh` 发布静态产物，保留此前发布的固定版本目录。产品发布与部署见同级仓库 `bibi-chat/deploy/releases/README.md`。

当前构建生成版本清单、原始 Markdown、llms.txt 和 llms-full.txt。文档来源及版权见 UPSTREAM.md、LICENSE。部署、数据库及启动参数说明由对应服务仓库维护。

## 更新浏览器安装包

1. 在相邻的 `bibi-browser-extension` 仓库执行 `corepack pnpm zip`。
2. 在本文档仓库执行 `npm run sync:browser`。脚本使用 `unzip` 核对清单版本，同步 ZIP 和 SHA-256。
3. 运行 `npm test` 和 `npm run build`，将下载文件和指南一起发布。
