# 开发指南

## 环境要求

- Node.js 20+
- Rust 1.70+
- Xcode Command Line Tools

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 生产构建
npm run tauri build
```

## 添加新 Provider

1. 在 `src-tauri/src/models.rs` 添加 Provider 类型
2. 在 `src-tauri/src/config.rs` 添加配置逻辑
3. 在 `src/components/ConfigEditor.tsx` 添加 UI 表单

## 测试 Keychain

```bash
# 在开发模式下测试凭据存储
npm run tauri dev
```

## 打包发布

```bash
# 1. 更新版本号 (package.json + tauri.conf.json)

# 2. 打标签
git tag v0.1.0
git push origin v0.1.0

# 3. GitHub Actions 自动构建
```

## 常见问题

### Q: 构建失败
A: 确保安装了 Xcode Command Line Tools: `xcode-select --install`

### Q: Keychain 无法访问
A: 检查 macOS 权限设置，允许应用访问 Keychain
