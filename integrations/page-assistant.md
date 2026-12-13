# 使用 JS SDK 嵌入助手

在业务系统中嵌入对话入口，用户就能在当前页面使用指定的智能体。如果只需在自己的浏览器中操作网页，可以直接使用[浏览器助手](/integrations/browser)。

## 在页面中添加助手

请平台管理员先完成[业务系统接入](/admin/business)。将下面的代码放在已授权页面的 `</body>` 前，把 `server` 换成 Bibi Chat 服务地址，`app` 换成绑定 ID。

```html
<script type="module">
  const server = 'https://chat.example.com'
  const { mountPageAssistant } = await import(
    server + '/page-assistant/sdk.js'
  )
  const assistant = mountPageAssistant({
    server,
    app: 'orders',
    title: '订单助手',
  })
</script>
```

打开页面，点击右下角的「订单助手」，用具备访问权限的账号登录并发送消息。单页应用在组件卸载时调用 `assistant.destroy()`，避免重复显示入口。

## 允许助手操作业务页面

仅提供对话时，使用上面的配置即可。需要助手操作页面时，在 `mountPageAssistant` 的配置中添加 `actions`，返回当前用户可执行的操作。下面的示例让助手滚动到页面中的订单列表。

```js
actions: () => {
  const orders = document.getElementById('order-list')
  if (!orders) return []
  return [{
    id: 'show-orders',
    label: '定位订单列表',
    run: () => orders.scrollIntoView(),
  }]
},
```

将 `order-list` 换成列表元素的 ID。涉及业务数据的操作应复用系统已有的权限检查和接口，按执行结果返回成功或失败信息。业务流程和核对规则可以写入[技能](/agents/skills)。
