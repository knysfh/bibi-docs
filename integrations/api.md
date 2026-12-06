# 智能体执行与管理 API

Bibi Chat 提供智能体执行 API 和机器身份管理 API，分别用于对话调用及维护配置。请先由管理员开通相应接入及授权。

## 智能体执行

执行接口使用管理员启用的 API Key 或配置的 OIDC 访问令牌 Bearer 认证。当执行 API 已授权时，在「设置 → 数据与隐私 → 智能体API密钥」创建密钥，并在创建窗口复制保存。密钥只显示一次，可在同一处删除失效密钥。先调用模型列表确认可访问智能体。

| 方法 | 路径 |
| --- | --- |
| GET | /api/agents/v1/models |
| POST | /api/agents/v1/chat/completions |
| POST | /api/agents/v1/responses |

OpenAI 兼容聊天调用示例（在自己的授权业务后端调用）：

```bash
curl https://chat.example.com/api/agents/v1/chat/completions   -H "Authorization: Bearer $BIBI_AGENT_TOKEN"   -H "Content-Type: application/json"   -d '{"model":"agent_id_here","messages":[{"role":"user","content":"整理本周工作"}],"stream":false}'
```

model 使用模型列表返回的智能体 ID。更新正式版本后可继续使用稳定 ID，执行权限和功能授权仍会校验。凭据应存储在调用方后端。

## 智能体管理 API

完整数据模型、参数、鉴权与错误响应见 [OpenAPI JSON](/reference/agents.openapi.json)。服务器基址为实际站点的 /api/agents/v1。运行实例也提供 /api/openapi.json。

管理 API 使用管理员配置的机器 OIDC 身份绑定到实际用户和租户。取得访问令牌后，可调用列表、智能体详情、知识文件及技能接口。

| 操作 | 路径（相对基址） |
| --- | --- |
| 列出、创建智能体 | GET、POST /agents |
| 查询、更新智能体 | GET、PATCH /agents/{id} |
| 智能体文件 | /agents/{id}/files |
| 技能及文本资源 | /skills、/skills/{id}、/skills/{id}/files/{relativePath} |

技能更新需要相应版本参数 expectedVersion，发生 HTTP 409 时读取当前版本再处理。读取或写入失败时检查身份绑定、租户、角色和资源 ACL。
