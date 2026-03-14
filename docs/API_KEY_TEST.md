# 🔑 API Key 测试报告

## 测试的 Key

```
sk-sp-54f7fc28bfb647b5a296b69346e10683
```

**Key 类型:** 阿里云百炼专属（`sk-sp-` 开头）

---

## 测试结果

### ✅ 有效的端点

| 端点 | 状态 | 响应 |
|------|------|------|
| `https://coding.dashscope.aliyuncs.com/apps/anthropic` | ⚠️ Key 有效，模型名不对 | `model xxx is not supported` |
| `https://coding.dashscope.aliyuncs.com/v1` | ❌ 未测试 | - |

### ❌ 无效的端点

| 端点 | 错误 |
|------|------|
| `https://dashscope.aliyuncs.com/compatible-mode/v1` | `Incorrect API key provided` |
| `https://bailian.aliyuncs.com/openapi/v1` | `API 令牌认证失败` |

---

## 🎯 正确的配置

### 阿里云百炼专属套餐

你的 Key 是 **阿里云百炼专属套餐**，需要使用：

**Base URL:**
```
https://coding.dashscope.aliyuncs.com/apps/anthropic
```

**支持的模型名称：**

根据错误提示，`claude-3-5-sonnet-20241022` 不支持，可能的模型名：

- `qwen-coder-plus` 
- `qwen-coder-turbo`
- `qwen-max`
- `qwen-plus`
- `qwen-turbo`

或者百炼专属的 Claude 模型名（需要确认）。

---

## 📋 在 Model Switch 中的配置

```json
{
  "id": "ali-bailian-coding",
  "name": "🔮 阿里云百炼 - 编程专属",
  "provider": "anthropic",
  "model": "qwen-coder-plus",
  "endpoint": "https://coding.dashscope.aliyuncs.com/apps/anthropic",
  "api_key_ref": "keychain://ali-bailian-key"
}
```

---

## ⚠️ 下一步

1. **确认模型名称** - 访问阿里云百炼控制台查看支持的模型列表
2. **更新配置** - 在 Model Switch 中修改模型名称
3. **测试运行** - 切换配置后测试 Claude Code

---

**请提供：**
1. 阿里云百炼控制台显示的可用模型列表
2. 或者截图你的百炼套餐页面

这样我可以帮你配置正确的模型名称！🚀
