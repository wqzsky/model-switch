# 阿里云百炼配置指南

## 🎯 自动适配 Cursor + Claude Code

阿里云百炼提供**双协议兼容**，可以同时支持 Cursor 和 Claude Code。

---

## 📋 配置说明

### 双协议端点

| 协议类型 | Base URL | 支持工具 |
|----------|----------|----------|
| **Anthropic 兼容** | `https://coding.dashscope.aliyuncs.com/apps/anthropic` | Claude Code, Claude Desktop |
| **OpenAI 兼容** | `https://coding.dashscope.aliyuncs.com/v1` | Cursor, VSCode, Continue |

---

## 🚀 在 Model Switch 中配置

### 方案 1: 双配置（推荐）

创建两个配置，按需切换：

#### 配置 1: Claude 兼容模式

```json
{
  "id": "ali-bailian-claude",
  "name": "🔮 阿里云百炼 - Claude",
  "provider": "anthropic",
  "model": "qwen-max",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic",
  "api_key_ref": "keychain://ali-bailian-key"
}
```

**使用场景：**
- ✅ Claude Code CLI
- ✅ Claude Desktop 应用
- ✅ 任何 Anthropic 兼容工具

#### 配置 2: Cursor 兼容模式

```json
{
  "id": "ali-bailian-cursor",
  "name": "🔮 阿里云百炼 - Cursor",
  "provider": "openai",
  "model": "qwen-max",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1",
  "api_key_ref": "keychain://ali-bailian-key"
}
```

**使用场景：**
- ✅ Cursor IDE
- ✅ VSCode + Continue 插件
- ✅ 任何 OpenAI 兼容工具

---

### 方案 2: 单配置自动适配

如果你只想配置一个，使用 **Anthropic 兼容模式**：

```json
{
  "id": "ali-bailian-main",
  "name": "🔮 阿里云百炼 - 主力",
  "provider": "anthropic",
  "model": "qwen-max",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic",
  "api_key_ref": "keychain://ali-bailian-key",
  "metadata": {
    "compatible_with": ["claude", "cursor"],
    "protocol": "anthropic"
  }
}
```

**优势：**
- ✅ 同时支持 Claude Code 和 Cursor
- ✅ Model Switch 自动同步环境变量
- ✅ 一键切换

---

## 🔑 获取 API Key

1. 访问 https://bailian.console.aliyun.com
2. 登录阿里云账号
3. 进入 **API-KEY 管理**
4. 创建新 Key
5. 复制 Key（格式：`sk-xxxxxxxx`）

---

## 📝 手动配置（不使用 Model Switch）

### Claude Code

```bash
# 添加到 ~/.zshrc
export ANTHROPIC_API_KEY="sk-你的百炼 Key"
export ANTHROPIC_BASE_URL="https://coding.dashscope.aliyuncs.com/apps/anthropic"

# 重新加载
source ~/.zshrc

# 验证
claude
```

### Cursor

1. 打开 Cursor 设置
2. 进入 **Models** 或 **AI** 设置
3. 选择 **Custom API**
4. 填写：
   - **API Provider:** OpenAI Compatible
   - **Base URL:** `https://coding.dashscope.aliyuncs.com/v1`
   - **API Key:** `sk-你的百炼 Key`
   - **Model:** `qwen-max`

---

## 🎯 Model Switch 自动同步

使用 Model Switch 后，切换配置会自动：

### 1. 同步环境变量

```bash
# 切换到 Claude 兼容模式
model-switch switch ali-bailian-claude

# 自动设置：
export ANTHROPIC_API_KEY="sk-..."
export ANTHROPIC_BASE_URL="https://coding.dashscope.aliyuncs.com/apps/anthropic"
```

### 2. 同步到工具配置

- ✅ `~/.claude/settings.json` (Claude)
- ✅ `~/.cursor/settings.json` (Cursor)
- ✅ Shell 环境变量
- ✅ launchctl 环境变量

---

## 📊 配置对比

| 配置 | Claude Code | Cursor | 推荐场景 |
|------|-------------|--------|----------|
| `ali-bailian-claude` | ✅ 原生支持 | ✅ 通过 env | 主要用 Claude |
| `ali-bailian-cursor` | ⚠️ 需要配置 | ✅ 原生支持 | 主要用 Cursor |
| 单配置 Anthropic | ✅ 原生支持 | ✅ 通过 env | 两者都用 |

---

## ⚠️ 常见问题

### Q: 为什么有两个端点？

**A:** 阿里云百炼提供两种 API 协议：
- **Anthropic 兼容** - 模仿 Claude API 格式
- **OpenAI 兼容** - 模仿 GPT API 格式

不同工具使用不同协议，所以提供两个端点。

### Q: 可以只用一个配置吗？

**A:** 可以！推荐使用 **Anthropic 兼容模式**，因为：
- Claude Code 原生支持
- Cursor 可以通过环境变量使用

### Q: 切换配置后需要重启工具吗？

**A:** 
- **Claude Code CLI:** 不需要，立即生效
- **Cursor:** 可能需要重启窗口
- **Claude Desktop:** 需要重启应用

### Q: 模型名称填什么？

**A:** 阿里云百炼支持的模型：
- `qwen-max` - 通义千问 Max（最强）
- `qwen-plus` - 通义千问 Plus（平衡）
- `qwen-turbo` - 通义千问 Turbo（最快）
- `qwen-long` - 长文本专用

---

## 🎉 最佳实践

### 日常开发

```bash
# 主力配置 - Claude 兼容
model-switch switch ali-bailian-claude

# 使用 Claude Code 写代码
claude
```

### 需要 Cursor 时

```bash
# 切换到 Cursor 兼容
model-switch switch ali-bailian-cursor

# 打开 Cursor
cursor
```

### 或者使用单配置

```bash
# 只配置一个 Anthropic 兼容
model-switch switch ali-bailian-main

# Claude Code 和 Cursor 都可以用
```

---

**配置完成后，Model Switch 会自动处理所有同步工作！** 🚀
