# 测试计划

## 单元测试

### Rust 后端测试

```bash
# 运行所有测试
cd src-tauri
cargo test

# 运行特定测试
cargo test config::tests
```

### 测试用例

#### 1. 配置管理测试

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_default_config() {
        let config = Config::default();
        assert_eq!(config.active_profile, "");
        assert_eq!(config.profiles.len(), 0);
    }

    #[test]
    fn test_save_and_load_config() {
        let mut config = Config::default();
        config.profiles.push(Profile {
            id: "test".to_string(),
            name: "Test Profile".to_string(),
            provider: "anthropic".to_string(),
            model: "claude-3".to_string(),
            api_key_ref: None,
            endpoint: None,
        });
        
        save_config(&config).unwrap();
        let loaded = load_config().unwrap();
        
        assert_eq!(loaded.profiles.len(), 1);
        assert_eq!(loaded.profiles[0].id, "test");
    }
}
```

#### 2. Keychain 测试

```rust
#[test]
fn test_keychain_roundtrip() {
    let account = "test-account";
    let password = "test-password-123";
    
    save_credentials(account, password).unwrap();
    let retrieved = get_credentials(account).unwrap();
    
    assert_eq!(retrieved, password);
    
    // 清理
    delete_credentials(account).unwrap();
}
```

---

## 手动测试清单

### 基础功能

- [ ] 启动应用
- [ ] 添加新配置
  - [ ] Claude API 配置
  - [ ] Ollama 本地配置
  - [ ] Gemini OAuth 配置
- [ ] 切换活跃配置
- [ ] 编辑配置
- [ ] 删除配置
  - [ ] 删除非活跃配置
  - [ ] 尝试删除活跃配置（应禁止）

### 导入导出

- [ ] 导出配置为 JSON
- [ ] 保存导出文件
- [ ] 清空所有配置
- [ ] 导入之前的配置
- [ ] 验证导入成功

### 搜索功能

- [ ] 搜索配置名称
- [ ] 搜索 Provider
- [ ] 搜索 Model
- [ ] 清除搜索

### 持久化

- [ ] 添加配置后重启应用
- [ ] 验证配置仍然存在
- [ ] 检查配置文件位置：`~/.config/model-switch/config.yaml`

---

## E2E 测试流程

### 场景 1：首次使用

1. 启动应用
2. 看到空状态提示
3. 点击"添加第一个配置"
4. 填写表单：
   - ID: `claude-work`
   - 名称：`工作 - Claude`
   - Provider: `anthropic`
   - 模型：`claude-sonnet-4-5-20250929`
5. 保存
6. 验证卡片显示
7. 点击卡片切换为活跃

### 场景 2：多配置管理

1. 添加 3 个配置：
   - Claude (工作)
   - Claude (个人)
   - Ollama (本地)
2. 验证列表显示
3. 切换不同配置
4. 验证活跃状态指示器

### 场景 3：配置迁移

1. 导出所有配置
2. 复制 JSON 到剪贴板
3. 删除所有配置
4. 导入 JSON
5. 验证配置恢复

---

## 性能测试

- [ ] 添加 50+ 配置的加载时间
- [ ] 搜索响应时间
- [ ] 切换配置响应时间
- [ ] 内存占用 < 100MB

---

## 兼容性测试

- [ ] macOS 10.15 (Catalina)
- [ ] macOS 11 (Big Sur)
- [ ] macOS 12 (Monterey)
- [ ] macOS 13 (Ventura)
- [ ] macOS 14 (Sonoma)
- [ ] Apple Silicon (M1/M2/M3)
- [ ] Intel Mac

---

## 安全测试

- [ ] API Key 不存储在配置文件中
- [ ] Keychain 访问需要用户授权
- [ ] 配置文件权限正确（600）
- [ ] 无明文敏感信息

---

运行测试后，更新测试结果到本文档。
