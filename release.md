# 文档版本

当前文档对应 Bibi Chat **{{ $frontmatter.release.version }}**。聊天组件基于 LibreChat **{{ $frontmatter.release.appVersion }}**。

<table>
  <thead><tr><th>组件</th><th>源码提交</th></tr></thead>
  <tbody>
    <tr v-for="(revision, component) in $frontmatter.release.sources" :key="component">
      <td>{{ component }}</td><td><code>{{ revision.slice(0, 12) }}</code></td>
    </tr>
  </tbody>
</table>

<p v-if="$frontmatter.release.status === 'development'">当前为开发文档，正式版本以发布清单为准。</p>

根路径展示当前文档，固定版本路径保存每次产品发布的完整文档。界面、模型和功能的可用性随组织配置及账号权限变化。

[当前版本的机器可读清单](/release.json)包含完整源码提交哈希及文档内容摘要。[供 AI 阅读的文档](/integrations/ai)也与本站版本对应。
