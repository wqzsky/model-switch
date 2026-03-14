# 常见问题 (FAQ)

## 安装问题

### Q: Rust 安装失败
**A:** 手动安装 Rust：
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
rustc --version  # 验证安装
```

### Q: npm install 失败
**A:** 清理缓存重试：
```bash
rm -rf node_modules package-lock.json
npm install
```

### Q: Tauri 依赖下载慢
**A:** 使用国内镜像：
```bash
export RUSTUP_DIST_SERVER=https://rsproxy.cn
export RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup
```

---

## 使用问题

### Q: 添加配置后无法切换
**A:** 检查：
1. 配置是否保存成功
2. 配置文件位置：`~/.config/model-switch/config.yaml`
3. 查看应用日志

### Q: Keychain 访问被拒绝
**A:** 在 macOS 系统设置中：
1. 打开"隐私与安全性"
2. 找到"辅助功能"
3. 允许 Model Switch 访问

### Q: 配置文件在哪里
**A:** macOS 路径：
```
~/.config/model-switch/config.yaml
```

查看内容：
```bash
cat ~/.config/model-switch/config.yaml
```

### Q: 如何备份配置
**A:** 两种方式：
1. 使用应用内"导入/导出"功能
2. 手动复制配置文件：
```bash
cp ~/.config/model-switch/config.yaml ~/backup/
```

---

## Provider 相关

### Q: Claude API Key 在哪里获取
**A:** 
1. 访问 https://console.anthropic.com
2. 登录账号
3. API Keys → Create Key

### Q: Ollama 无法连接
**A:** 
1. 确认 Ollama 已安装：`brew list ollama`
2. 启动服务：`ollama serve`
3. 下载模型：`ollama pull qwen2.5-coder:7b`
4. 检查端点：`http://localhost:11434`

### Q: Gemini 如何认证
**A:** 
1. 添加 Gemini 配置
2. 首次使用会自动打开浏览器
3. 登录 Google 账号授权
4. Token 会自动保存到 Keychain

### Q: OpenRouter 支持哪些模型
**A:** 300+ 模型，包括：
- Claude 系列
- GPT 系列
- Llama 系列
- Gemini 系列
- 更多访问 https://openrouter.ai/models

---

## 故障排查

### Q: 应用无法启动
**A:** 
1. 检查 macOS 版本（需要 10.15+）
2. 查看控制台日志
3. 重新安装：`brew reinstall --cask model-switch`

### Q: 配置丢失
**A:** 
1. 检查配置文件是否存在
2. 从备份恢复
3. 使用导入功能恢复

### Q: 切换配置无响应
**A:** 
1. 重启应用
2. 删除配置文件重新添加
3. 检查系统日志

---

## 性能问题

### Q: 应用占用内存高
**A:** 
- 正常占用：50-100MB
- 如果超过 200MB，重启应用
- 减少配置数量（建议 < 50 个）

### Q: 启动速度慢
**A:** 
- 首次启动需要加载配置，较慢正常
- 后续启动应 < 2 秒
- 如果持续慢，检查配置文件大小

---

## 安全问题

### Q: API Key 安全吗
**A:** 
- ✅ 存储在 Mac Keychain（系统级加密）
- ✅ 配置文件只存引用，不存明文
- ✅ 应用沙盒隔离
- ⚠️ 不要分享导出的 JSON（包含 Key 引用）

### Q: 配置会被上传吗
**A:** 
- ❌ 不会上传任何数据
- ❌ 没有云端同步
- ✅ 纯本地存储

---

## 开发相关

### Q: 如何贡献代码
**A:** 
1. Fork 项目
2. 创建分支：`git checkout -b feature/xxx`
3. 提交代码
4. 发起 Pull Request

### Q: 如何报告 Bug
**A:** 
1. 访问 GitHub Issues
2. 创建新 Issue
3. 描述问题 + 复现步骤 + 系统信息

### Q: 可以自定义 Provider 吗
**A:** 
可以！参考 `src-tauri/src/config.rs` 添加新 Provider 支持。

---

## 其他

### Q: 支持 Windows/Linux 吗
**A:** 
- ✅ Tauri 支持跨平台
- 🔄 目前优先开发 Mac 版本
- 📅 Windows/Linux 版本计划中

### Q: 有移动端吗
**A:** 
- ❌ 暂无移动端计划
- 💡 未来可能开发 iOS/Android

### Q: 如何更新
**A:** 
```bash
# Homebrew 安装
brew update
brew upgrade model-switch

# 手动安装
下载最新版 .dmg 覆盖安装
```

---

**还有其他问题？** 在 GitHub 发起 Issue 或联系开发者。
