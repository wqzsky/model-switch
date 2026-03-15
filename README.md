# 🔄 Model Switch

AI Model Configuration Manager for Mac

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/wqzsky/model-switch/releases)
[![Platform](https://img.shields.io/badge/platform-macOS-lightgrey.svg)](https://github.com/wqzsky/model-switch)
[![Built with Tauri](https://img.shields.io/badge/built%20with-Tauri%202-orange.svg)](https://tauri.app/)

一个用于管理和切换 Claude Code 与 Codex 不同供应商配置的桌面应用。

> **v1.1.0 重大更新**：原子写入 + 备份回滚机制、移除环境变量依赖、支持 custom provider

---

## ✨ 核心特性

### 🔒 安全可靠
- **原子写入** - 先写临时文件，再重命名，防止配置损坏
- **备份回滚** - 切换失败自动恢复原配置
- **Live 配置同步** - 直接写入 `~/.claude/settings.json`

### 🎯 模型管理
- **多供应商支持** - 阿里云百炼、Moonshot、智谱 AI 等
- **一键切换** - 无需手动修改配置文件
- **custom provider** - 支持自定义兼容 Anthropic 协议的 endpoint

### 🚀 零干扰
- **不依赖环境变量** - 不会污染 shell 配置
- **后台运行** - 系统托盘快速切换
- **自动同步** - 切换后立即生效

---

## 📦 安装

### 从源码构建

```bash
# 1. 克隆项目
git clone https://github.com/wqzsky/model-switch.git
cd model-switch

# 2. 安装依赖
cd src-tauri

# 3. 构建 release 版本
cargo build --release

# 4. 运行应用
./target/release/model-switch
```

### 系统要求

- **macOS**: 10.15 (Catalina) 及以上
- **Rust**: 1.75+
- **Tauri CLI**: 2.0+

---

## 🚀 使用说明

### 1. 配置供应商

编辑 `~/.config/model-switch/config.yaml`：

```yaml
active_profile: kimi2.5

profiles:
  # 阿里云百炼 - 通义千问
  - id: ali-bailian-claude-coder
    name: 🔮 百炼 - Claude 兼容 (编程)
    provider: anthropic
    model: qwen3.5-plus
    endpoint: https://coding.dashscope.aliyuncs.com/apps/anthropic
    api_key_ref: keychain://ali-bailian-key
    
  # Kimi K2.5
  - id: kimi2.5
    name: 🌙 Kimi K2.5
    provider: anthropic
    model: kimi-k2.5
    endpoint: https://coding.dashscope.aliyuncs.com/apps/anthropic
    api_key_ref: keychain://ali-bailian-key
    
  # 智谱 GLM
  - id: glm-5
    name: 🧠 智谱 GLM-5
    provider: openai
    model: glm-5
    endpoint: https://coding.dashscope.aliyuncs.com/v1
    api_key_ref: keychain://ali-bailian-key
```

### 2. 存储 API Key

```bash
# 使用 macOS Keychain 存储
security add-generic-password -s "ali-bailian-key" -a "api_key" -w "sk-xxxxx"
```

### 3. 切换模型

#### 方法 1：修改配置文件
```bash
# 编辑 config.yaml
active_profile: kimi2.5

# 重启 model-switch
killall model-switch
./target/release/model-switch
```

#### 方法 2：使用 UI（开发中）
启动应用后在界面中选择供应商。

### 4. 验证切换

```bash
# 打开 Claude Code
claude

# 查看当前模型
/model

# 应该显示配置的模型名称
kimi-k2.5
```

---

## 📁 配置文件位置

| 文件 | 路径 | 说明 |
|------|------|------|
| **主配置** | `~/.config/model-switch/config.yaml` | 供应商配置 |
| **环境变量** | `~/.config/model-switch/current.env` | 当前环境变量 |
| **Shell 初始化** | `~/.config/model-switch/shell-init.sh` | Shell 初始化脚本 |
| **Claude 配置** | `~/.claude/settings.json` | Claude Code 配置（Live） |
| **Codex 配置** | `~/.codex/auth.json` | Codex 配置（Live） |

---

## 🔧 技术架构

### 项目结构

```
model-switch/
├── src-tauri/              # Rust 后端
│   ├── src/
│   │   ├── main.rs         # 应用入口
│   │   ├── commands.rs     # Tauri 命令
│   │   ├── config.rs       # 配置管理
│   │   ├── keychain.rs     # Keychain 集成
│   │   ├── models.rs       # 数据结构
│   │   └── sync.rs         # 配置同步（原子写入）
│   └── tauri.conf.json
├── config.yaml             # 配置示例
└── README.md
```

### 核心功能

#### 1. 原子写入（v1.1.0+）
```rust
fn atomic_write_json(path: &Path, content: &str) -> Result<(), String> {
    // 1. 备份原文件 (.bak)
    // 2. 写入临时文件 (.tmp)
    // 3. 原子重命名
    // 4. 失败回滚
    // 5. 清理备份
}
```

#### 2. Live 配置同步
```rust
fn sync_claude_code(profile: &Profile) -> Result<(), String> {
    // 直接写入 ~/.claude/settings.json
    // 更新 model 和 env 配置
    // 原子写入，防止损坏
}
```

#### 3. 环境变量管理
```rust
fn write_env_file(path: &Path, envs: &BTreeMap<String, String>) -> Result<(), String> {
    // 原子写入 current.env
    // shell-init.sh 自动加载
}
```

---

## 🆚 对比 cc-switch

| 功能 | cc-switch | model-switch | 说明 |
|------|-----------|--------------|------|
| **原子写入** | ✅ | ✅ | 防止配置损坏 |
| **备份回滚** | ✅ | ✅ | 切换失败可恢复 |
| **环境变量** | ❌ 不依赖 | ✅ 已移除 | v1.1.0+ 不依赖 |
| **Live 配置** | ✅ | ✅ | 直接写入 |
| **custom provider** | ✅ | ✅ | 支持自定义 endpoint |
| **系统托盘** | ✅ | ⏳ 开发中 | 快速切换 |
| **GUI 界面** | ✅ React | ⏳ 开发中 | Tauri + React |
| **插件同步** | ✅ | ❌ 待实现 | Claude 插件 |

---

## 📝 更新日志

### v1.1.0 (2026-03-15)

**🔧 核心改进**
- ✅ 实现原子写入：先写临时文件，再重命名
- ✅ 自动备份回滚：切换失败可恢复原配置
- ✅ 移除环境变量依赖：.zshrc 已注释硬编码配置

**✨ 代码改进**
- `sync_claude_code`: 支持 `custom` provider
- `sync_claude_code`: 同时更新 `env` 配置
- `write_env_file`: 原子写入 + 备份
- `atomic_write_json`: 通用原子写入函数

**🎯 修复问题**
- model-switch 切换后 Claude Code 未同步
- 环境变量覆盖 model-switch 配置
- 配置写入可能损坏（已修复）

**📊 代码统计**
- `src-tauri/src/sync.rs`: +78 行 -6 行

### v1.0.0 (2026-03-14)

- 初始版本发布
- 支持多供应商配置
- Keychain 安全存储 API Key
- 自动同步 Claude Code 配置

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发命令

```bash
cd src-tauri

# 格式化 Rust 代码
cargo fmt

# 运行 clippy 检查
cargo clippy

# 构建 release 版本
cargo build --release

# 运行测试
cargo test
```

---

## 📄 License

MIT License

---

## 🙏 致谢

- [cc-switch](https://github.com/eduStack/cc-switch) - 原子写入和备份回滚机制参考
- [Tauri](https://tauri.app/) - 跨平台桌面应用框架
- [Claude Code](https://claude.ai/) - AI 编程助手

---

## 📮 联系方式

- **GitHub**: https://github.com/wqzsky/model-switch
- **Issues**: https://github.com/wqzsky/model-switch/issues
