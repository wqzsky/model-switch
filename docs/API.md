# API 文档

## Tauri Commands

这些函数从前端通过 `invoke()` 调用。

### `list_profiles()`

获取所有配置列表。

**参数:** 无

**返回:** `Promise<Profile[]>`

```typescript
const profiles = await invoke("list_profiles");
```

---

### `switch_profile(profileId: string)`

切换活跃配置。

**参数:**
- `profileId` - 配置 ID

**返回:** `Promise<void>`

```typescript
await invoke("switch_profile", { profileId: "claude-work" });
```

---

### `add_profile(profile: Profile)`

添加新配置。

**参数:**
- `profile` - 配置对象

**返回:** `Promise<void>`

```typescript
await invoke("add_profile", {
  profile: {
    id: "claude-work",
    name: "工作 - Claude",
    provider: "anthropic",
    model: "claude-sonnet-4-5-20250929",
  }
});
```

---

### `update_profile(profile: Profile)`

更新现有配置。

**参数:**
- `profile` - 配置对象（必须包含现有 ID）

**返回:** `Promise<void>`

```typescript
await invoke("update_profile", {
  profile: {
    id: "claude-work",
    name: "工作 - Claude (更新)",
    provider: "anthropic",
    model: "claude-3-5-sonnet-20241022",
  }
});
```

---

### `delete_profile(profileId: string)`

删除配置。

**参数:**
- `profileId` - 配置 ID

**返回:** `Promise<void>`

```typescript
await invoke("delete_profile", { profileId: "claude-work" });
```

---

### `save_credentials(account: string, password: string)`

保存凭据到 Keychain。

**参数:**
- `account` - 账户标识
- `password` - 凭据（API Key 或 Token）

**返回:** `Promise<void>`

```typescript
await invoke("save_credentials", {
  account: "anthropic-work-key",
  password: "sk-ant-..."
});
```

---

### `get_credentials(account: string)`

从 Keychain 获取凭据。

**参数:**
- `account` - 账户标识

**返回:** `Promise<string>`

```typescript
const apiKey = await invoke("get_credentials", {
  account: "anthropic-work-key"
});
```

---

## 数据结构

### Profile

```typescript
interface Profile {
  id: string;              // 唯一标识符
  name: string;            // 显示名称
  provider: string;        // 服务提供商
  model: string;           // 模型名称
  api_key_ref?: string;    // Keychain 中的凭据引用
  endpoint?: string;       // API 端点（本地模型需要）
}
```

### Config (YAML)

```yaml
active_profile: claude-work

profiles:
  - id: claude-work
    name: 工作 - Claude
    provider: anthropic
    model: claude-sonnet-4-5-20250929
    api_key_ref: keychain://anthropic-work-key
    
  - id: ollama-local
    name: 本地 - Ollama
    provider: ollama
    endpoint: http://localhost:11434
    model: qwen2.5-coder:7b
```

---

## 配置文件位置

- **macOS:** `~/.config/model-switch/config.yaml`
- **配置文件目录:** `~/.config/model-switch/`

---

## 错误处理

所有命令在失败时返回错误字符串：

```typescript
try {
  await invoke("switch_profile", { profileId: "invalid-id" });
} catch (error) {
  console.error(error); // "Profile 'invalid-id' not found"
}
```

常见错误：
- `Profile 'xxx' not found` - 配置不存在
- `Profile 'xxx' already exists` - 配置已存在
- `Failed to read config: xxx` - 配置文件读取失败
- `Keychain error: xxx` - Keychain 访问失败
