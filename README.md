# 🔄 Model Switch

AI Model Configuration Manager for Mac

## 功能

- ✅ 多模型配置管理（Claude/Gemini/Ollama/本地模型等）
- ✅ 一键切换活跃配置
- ✅ Mac Keychain 安全存储 API Key
- ✅ 纯本地存储，无云端同步
- ✅ 轻量级桌面应用
- ✅ **自动适配 Cursor 和 Claude Code**
- ✅ **支持阿里云百炼双协议**（Anthropic/OpenAI 兼容）

## 安装

### 从源码构建

```bash
# 1. 克隆项目
git clone https://github.com/你的用户名/model-switch.git
cd model-switch

# 2. 安装依赖
npm install

# 3. 开发模式运行
npm run tauri dev

# 4. 生产构建
npm run tauri build
```

构建完成后，在 `src-tauri/target/release/bundle/dmg/` 找到安装包。

## 配置

配置文件存储在：`~/.config/model-switch/config.yaml`

### 配置示例

#### 阿里云百炼（推荐）- 自动适配 Cursor + Claude

```yaml
active_profile: ali-bailian-claude

profiles:
  # 兼容 Anthropic 协议 - 支持 Claude Code
  - id: ali-bailian-claude
    name: 🔮 阿里云百炼 - Claude 兼容
    provider: anthropic
    model: qwen-max
    endpoint: https://coding.dashscope.aliyuncs.com/apps/anthropic
    api_key_ref: keychain://ali-bailian-key
    
  # 兼容 OpenAI 协议 - 支持 Cursor
  - id: ali-bailian-cursor
    name: 🔮 阿里云百炼 - OpenAI 兼容
    provider: openai
    model: qwen-max
    endpoint: https://coding.dashscope.aliyuncs.com/v1
    api_key_ref: keychain://ali-bailian-key

  # Claude 官方
  - id: claude-official
    name: Claude - 官方
    provider: anthropic
    model: claude-sonnet-4-5-20250929
    api_key_ref: keychain://anthropic-key
    
  # Ollama 本地
  - id: ollama-local
    name: 本地 - Ollama
    provider: ollama
    endpoint: http://localhost:11434
    model: qwen2.5-coder:7b
```

## 开发

### 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Rust + Tauri v2
- **存储**: YAML 配置文件 + Mac Keychain

### 项目结构

```
model-switch/
├── src/              # React 前端
├── src-tauri/        # Rust 后端
│   ├── src/
│   │   ├── main.rs
│   │   ├── commands.rs    # API 接口
│   │   ├── config.rs      # 配置管理
│   │   ├── keychain.rs    # Keychain 集成
│   │   └── models.rs      # 数据结构
│   └── tauri.conf.json
└── package.json
```

## 发布

### GitHub Releases

```bash
# 打标签
git tag v0.1.0
git push origin v0.1.0

# GitHub Actions 自动构建并发布
```

### Homebrew Tap

```bash
# 创建 Tap 仓库
github.com/你的用户名/homebrew-model-switch

# 添加 Cask
Casks/model-switch.rb
```

## License

MIT

## 作者

Your Name
