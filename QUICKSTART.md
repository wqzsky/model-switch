# 快速开始指南

## 前置要求

- ✅ Node.js 20+ (已安装 v24.5.0)
- ⏳ Rust 1.70+ (安装中)
- ✅ macOS 10.15+

## 安装步骤

### 1. 安装依赖

```bash
cd /Users/wangqingzhao/Downloads/workSpace/privateWorkSpace/model-switch
npm install
```

### 2. 开发模式运行

```bash
# 启动开发服务器
npm run tauri dev
```

首次运行会自动下载 Tauri 和 Rust 依赖，可能需要 5-10 分钟。

### 3. 生产构建

```bash
# 构建 .dmg 安装包
npm run tauri build
```

构建完成后在 `src-tauri/target/release/bundle/dmg/` 找到安装包。

---

## 常见问题

### Q: Rust 安装失败
```bash
# 手动安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
```

### Q: 权限错误
```bash
# 确保有 Xcode Command Line Tools
xcode-select --install
```

### Q: 构建失败
```bash
# 清理缓存重新构建
rm -rf src-tauri/target
npm run tauri build
```

---

## 验证安装

运行后应该看到：
- ✅ 应用窗口打开
- ✅ 显示 "Model Switch" 标题
- ✅ 可以添加配置
- ✅ 可以切换配置

---

## 下一步

1. 添加你的第一个 AI 模型配置
2. 测试切换功能
3. 检查配置文件：`~/.config/model-switch/config.yaml`

---

## 项目结构

```
model-switch/
├── src/              # React 前端
│   ├── components/   # UI 组件
│   ├── App.tsx       # 主界面
│   └── styles/       # 样式
├── src-tauri/        # Rust 后端
│   ├── src/
│   │   ├── commands.rs    # API 接口
│   │   ├── config.rs      # 配置管理
│   │   └── keychain.rs    # Keychain 存储
│   └── tauri.conf.json
└── docs/             # 文档
```

---

**有问题？** 查看 [DEVELOPMENT.md](./DEVELOPMENT.md) 或 [API.md](./API.md)
