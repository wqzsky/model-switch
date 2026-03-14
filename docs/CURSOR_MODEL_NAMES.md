# Cursor 模型名称对照表

## 📋 模型名称格式说明

在 **Cursor** 中使用阿里云百炼模型时，部分模型名称需要将**点号 (`.`) 替换为横杠 (`-`)**。

---

## 🔄 名称转换规则

| 原始模型名 (控制台) | Cursor 中的名称 | 转换规则 |
|-------------------|----------------|----------|
| `kimi-k2.5` | `kimi-k2-5` | `.` → `-` |
| `glm-4.7` | `glm-4-7` | `.` → `-` |
| `qwen3.5-plus` | `qwen3.5-plus` | ✅ 保持不变 |
| `qwen3-coder-plus` | `qwen3-coder-plus` | ✅ 保持不变 |
| `qwen3-max-2026-01-23` | `qwen3-max-2026-01-23` | ✅ 保持不变 |
| `glm-5` | `glm-5` | ✅ 保持不变 |
| `MiniMax-M2.5` | `MiniMax-M2-5` | `.` → `-` |

---

## ✅ 完整配置示例

### Claude Code (Anthropic 兼容)

```json
{
  "id": "ali-bailian-claude-coder",
  "name": "百炼 - Claude 兼容 (编程)",
  "provider": "anthropic",
  "model": "qwen3-coder-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic"
}
```

**模型名称:** 使用控制台原始名称 ✅

---

### Cursor (OpenAI 兼容)

#### 千问编程

```json
{
  "id": "ali-bailian-cursor-coder",
  "name": "百炼 - Cursor (编程)",
  "provider": "openai",
  "model": "qwen3-coder-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1"
}
```

**模型名称:** `qwen3-coder-plus` ✅

---

#### Kimi

```json
{
  "id": "ali-bailian-cursor-kimi",
  "name": "百炼 - Cursor (Kimi)",
  "provider": "openai",
  "model": "kimi-k2-5",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1"
}
```

**模型名称:** `kimi-k2-5` (注意点号变横杠) ⚠️

---

#### 智谱 GLM-5

```json
{
  "id": "ali-bailian-cursor-glm5",
  "name": "百炼 - Cursor (智谱 GLM-5)",
  "provider": "openai",
  "model": "glm-5",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1"
}
```

**模型名称:** `glm-5` ✅

---

#### 智谱 GLM-4

```json
{
  "id": "ali-bailian-cursor-glm4",
  "name": "百炼 - Cursor (智谱 GLM-4)",
  "provider": "openai",
  "model": "glm-4-7",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1"
}
```

**模型名称:** `glm-4-7` (注意点号变横杠) ⚠️

---

## 📊 完整对照表

### 千问系列

| 控制台名称 | Claude Code | Cursor |
|-----------|-------------|--------|
| `qwen3.5-plus` | `qwen3.5-plus` | `qwen3.5-plus` |
| `qwen3-max-2026-01-23` | `qwen3-max-2026-01-23` | `qwen3-max-2026-01-23` |
| `qwen3-coder-next` | `qwen3-coder-next` | `qwen3-coder-next` |
| `qwen3-coder-plus` | `qwen3-coder-plus` | `qwen3-coder-plus` |

### 智谱系列

| 控制台名称 | Claude Code | Cursor |
|-----------|-------------|--------|
| `glm-5` | `glm-5` | `glm-5` |
| `glm-4.7` | `glm-4.7` | `glm-4-7` ⚠️ |

### Kimi 系列

| 控制台名称 | Claude Code | Cursor |
|-----------|-------------|--------|
| `kimi-k2.5` | `kimi-k2.5` | `kimi-k2-5` ⚠️ |

### MiniMax 系列

| 控制台名称 | Claude Code | Cursor |
|-----------|-------------|--------|
| `MiniMax-M2.5` | `MiniMax-M2.5` | `MiniMax-M2-5` ⚠️ |

---

## 🎯 记忆规则

**简单记忆：**
- **Claude Code:** 全部使用原始名称 ✅
- **Cursor:** 只有带版本号的模型需要转换 (`x.y` → `x-y`)

**需要转换的模型：**
- `kimi-k2.5` → `kimi-k2-5`
- `glm-4.7` → `glm-4-7`
- `MiniMax-M2.5` → `MiniMax-M2-5`

**不需要转换的模型：**
- 千问系列 (`qwen3.x`)
- GLM-5
- 其他没有点号的模型

---

## ⚠️ 常见错误

### 错误 1: 在 Cursor 中使用原始名称

```json
{
  "model": "kimi-k2.5"  // ❌ 错误
}
```

**错误信息:**
```
model `kimi-k2.5` is not supported
```

**解决:**
```json
{
  "model": "kimi-k2-5"  // ✅ 正确
}
```

---

### 错误 2: 在 Claude Code 中使用转换后的名称

```json
{
  "model": "kimi-k2-5"  // ❌ 错误
}
```

**错误信息:**
```
model `kimi-k2-5` is not supported
```

**解决:**
```json
{
  "model": "kimi-k2.5"  // ✅ 正确
}
```

---

## 🚀 快速配置

### 在 Cursor 中配置

1. 打开 Cursor 设置
2. 进入 **Models** 或 **AI** 设置
3. 选择 **Custom API**
4. 填写：
   - **API Provider:** OpenAI Compatible
   - **Base URL:** `https://coding.dashscope.aliyuncs.com/v1`
   - **API Key:** `sk-sp-54f7fc28bfb647b5a296b69346e10683`
   - **Model:** `kimi-k2-5` (注意格式)

---

## 📝 总结

| 工具 | 模型名称格式 | 示例 |
|------|-------------|------|
| **Claude Code** | 原始名称 | `kimi-k2.5` |
| **Cursor** | 点号变横杠 | `kimi-k2-5` |
| **Model Switch** | 自动处理 | 自动适配 |

**使用 Model Switch 可以自动处理模型名称转换！** 🎉
