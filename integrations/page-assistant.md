# 网页助手、浏览器扩展与 JS SDK

网页助手把已发布的智能体嵌入业务页面。管理员分配接入绑定，用户使用自身登录身份操作。

## 管理员绑定

1. 打开管理面板「平台管理 → 网页助手接入」，新建接入。
2. 填写绑定 ID、名称和智能体 ID 或项目 ID，企业部署选择对应租户。只填写项目时使用项目的默认智能体，同时指定智能体时以明确选择的智能体为准。
3. 配置允许的网页 Origin 或 Chrome 扩展 ID。Origin 包含协议、域名及端口。
4. 启用绑定，复制接入参数并交给业务系统开发者或扩展使用者。

停用保留绑定配置，撤销阻止后续访问。更新智能体的正式版本可继续使用同一绑定 ID。是否能够调用业务工具仍取决于用户权限。

## JS SDK

在允许的 HTTPS 业务页面中加载实际 Bibi Chat 站点提供的 SDK：

```js
import { mountPageAssistant } from 'https://chat.example.com/page-assistant/sdk.js'

const assistant = mountPageAssistant({
  server: 'https://chat.example.com',
  app: 'ops',
  title: '业务助手',
})
// SPA 组件卸载时调用 assistant.destroy()
```

将示例域名和 app 替换为管理面板提供的值。app 是接入绑定 ID，绑定配置保存目标智能体或项目的 ID。通过实际业务用户登录验证助手、来源和业务数据访问。

## 浏览器扩展

在组织批准的 Bibi Chat 扩展中，填写服务地址和绑定 ID。在授权业务站点打开助手，按提示登录。扩展 ID 与页面来源需符合管理员配置。绑定禁用、撤销及账号权限变更会影响后续请求。
