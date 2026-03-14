# 🎉 阿里云百炼 Coding Plan 配置完成！

## ✅ 测试通过

**模型:** `qwen3-coder-plus`  
**端点:** `https://coding.dashscope.aliyuncs.com/apps/anthropic`  
**状态:** ✅ Claude Code 可以正常使用

---

## 📋 你的套餐支持的模型

| 品牌 | 模型 | 能力 | 推荐场景 |
|------|------|------|----------|
| **千问** | `qwen3.5-plus` | 全能 | 日常开发 |
| | `qwen3-max-2026-01-23` | 最强 | 复杂任务 |
| | `qwen3-coder-next` | 编程 | 代码生成 |
| | `qwen3-coder-plus` | 编程 | 代码优化 ✅ |
| **智谱** | `glm-5` | 全能 | 日常开发 |
| | `glm-4.7` | 全能 | 平衡 |
| **Kimi** | `kimi-k2.5` | 长文本 | 文档分析 |
| **MiniMax** | `MiniMax-M2.5` | 全能 | 日常开发 |

---

## 🚀 在 Model Switch 中使用

### 方案 1: 使用 GUI 应用

1. 打开 Model Switch 应用
2. 点击 **"+ 添加配置"**
3. 填写：
   - **配置 ID:** `ali-bailian-claude-coder`
   - **配置名称:** `百炼 - Claude 兼容 (编程)`
   - **服务提供商:** `自定义 API` 或 `Anthropic`
   - **模型名称:** `qwen3-coder-plus`
   - **API 端点:** `https://coding.dashscope.aliyuncs.com/apps/anthropic`
4. 保存
5. 点击配置卡片切换到该配置
6. 点击 **Claude Code** 按钮启动

---

### 方案 2: 手动配置环境变量

```bash
# 添加到 ~/.zshrc
export ANTHROPIC_API_KEY="sk-sp-54f7fc28bfb647b5a296b69346e10683"
export ANTHROPIC_BASE_URL="https://coding.dashscope.aliyuncs.com/apps/anthropic"
export ANTHROPIC_MODEL="qwen3-coder-plus"

# 重新加载
source ~/.zshrc

# 测试
claude "你好"
```

---

## 🎯 推荐配置组合

### 日常开发

```json
{
  "id": "ali-bailian-claude-plus",
  "name": "百炼 - Claude 兼容 (全能)",
  "provider": "anthropic",
  "model": "qwen3.5-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic"
}
```

### 代码生成/优化

```json
{
  "id": "ali-bailian-claude-coder",
  "name": "百炼 - Claude 兼容 (编程)",
  "provider": "anthropic",
  "model": "qwen3-coder-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic"
}
```

### 使用 Cursor

```json
{
  "id": "ali-bailian-cursor-coder",
  "name": "百炼 - Cursor (编程)",
  "provider": "openai",
  "model": "qwen3-coder-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/v1"
}
```

**注意：Cursor 中的模型名称格式**

| 原始模型名 | Cursor 中的名称 |
|-----------|----------------|
| `kimi-k2.5` | `kimi-k2-5` (点号变横杠) |
| `glm-4.7` | `glm-4-7` (点号变横杠) |
| `qwen3.5-plus` | `qwen3.5-plus` (保持不变) |
| `qwen3-coder-plus` | `qwen3-coder-plus` (保持不变) |
| `glm-5` | `glm-5` (保持不变) |

---

## 📊 配置对比

| 配置 | Claude Code | Cursor | 推荐场景 |
|------|-------------|--------|----------|
| `ali-bailian-claude-coder` | ✅ 原生支持 | ✅ 通过 env | 代码优化 |
| `ali-bailian-claude-plus` | ✅ 原生支持 | ✅ 通过 env | 日常开发 |
| `ali-bailian-cursor-coder` | ⚠️ 需要配置 | ✅ 原生支持 | Cursor 用户 |

---

## ⚡ 快速切换

```bash
# 切换到编程配置
model-switch switch ali-bailian-claude-coder

# 切换到全能配置
model-switch switch ali-bailian-claude-plus

# 切换到 Cursor 配置
model-switch switch ali-bailian-cursor-coder
```

---

## 🎉 完成！

现在你可以：
- ✅ 使用 Claude Code 进行代码开发
- ✅ 使用 Cursor 进行代码编辑
- ✅ 在不同模型之间快速切换
- ✅ 享受阿里云百炼的强大能力

**Happy Coding!** 🚀
