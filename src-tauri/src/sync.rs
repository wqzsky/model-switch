use crate::config;
use crate::keychain;
use crate::models::{ApplyResult, Config, Profile};
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

const SHELL_INIT_MARKER_START: &str = "# >>> model-switch initialize >>>";
const SHELL_INIT_MARKER_END: &str = "# <<< model-switch initialize <<<";

pub fn apply_profile(config: &Config, profile: &Profile) -> Result<ApplyResult, String> {
    let mut warnings = Vec::new();
    let envs = build_env_map(profile, &mut warnings);

    let model_switch_dir = get_model_switch_dir()?;
    fs::create_dir_all(&model_switch_dir)
        .map_err(|e| format!("Failed to create model-switch directory: {}", e))?;

    let shell_env_path = model_switch_dir.join("current.env");
    write_env_file(&shell_env_path, &envs)?;
    ensure_shell_init()?;

    sync_launchctl(&envs, &mut warnings);
    sync_claude_code(profile, &mut warnings)?;

    if let Some(custom_path) = config.custom_env_path.as_deref().filter(|path| !path.trim().is_empty()) {
        let expanded = expand_path(custom_path);
        if let Some(parent) = expanded.parent() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create custom env directory: {}", e))?;
        }
        write_env_file(&expanded, &envs)?;
    }

    let mut applied_targets = vec![
        format!("shell env: {}", shell_env_path.display()),
        "shell profiles: ~/.zshrc and ~/.bashrc".to_string(),
        "launchctl environment".to_string(),
    ];

    if profile.provider == "anthropic" {
        applied_targets.push("Claude Code user settings".to_string());
    }

    if let Some(custom_path) = config.custom_env_path.as_deref().filter(|path| !path.trim().is_empty()) {
        applied_targets.push(format!("custom env file: {}", expand_path(custom_path).display()));
    }

    Ok(ApplyResult {
        applied_targets,
        warnings,
    })
}

fn build_env_map(profile: &Profile, warnings: &mut Vec<String>) -> BTreeMap<String, String> {
    let mut envs = BTreeMap::new();
    let api_key = resolve_api_key(profile, warnings);
    let provider = profile.provider.trim().to_lowercase();

    envs.insert("MODEL_SWITCH_PROFILE_ID".to_string(), profile.id.clone());
    envs.insert("MODEL_SWITCH_PROFILE_NAME".to_string(), profile.name.clone());
    envs.insert("MODEL_SWITCH_PROVIDER".to_string(), provider.clone());
    envs.insert("MODEL_SWITCH_MODEL".to_string(), profile.model.clone());

    if let Some(endpoint) = profile.endpoint.as_ref().filter(|value| !value.trim().is_empty()) {
        envs.insert("MODEL_SWITCH_ENDPOINT".to_string(), endpoint.clone());
    }

    match provider.as_str() {
        "anthropic" => {
            if let Some(key) = api_key {
                envs.insert("ANTHROPIC_API_KEY".to_string(), key);
            } else {
                warnings.push("当前 AnthropIc 配置没有可用的 API Key，已跳过 ANTHROPIC_API_KEY。".to_string());
            }

            envs.insert("ANTHROPIC_MODEL".to_string(), profile.model.clone());

            if let Some(endpoint) = profile.endpoint.as_ref().filter(|value| !value.trim().is_empty()) {
                envs.insert("ANTHROPIC_BASE_URL".to_string(), endpoint.clone());
            }
        }
        "openai" | "openrouter" | "custom" => {
            if let Some(key) = api_key {
                envs.insert("OPENAI_API_KEY".to_string(), key);
            } else {
                warnings.push("当前 OpenAI 兼容配置没有可用的 API Key，已跳过 OPENAI_API_KEY。".to_string());
            }

            envs.insert("OPENAI_MODEL".to_string(), profile.model.clone());

            if let Some(endpoint) = profile.endpoint.as_ref().filter(|value| !value.trim().is_empty()) {
                envs.insert("OPENAI_BASE_URL".to_string(), endpoint.clone());
            }
        }
        "google" => {
            if let Some(key) = api_key {
                envs.insert("GOOGLE_API_KEY".to_string(), key.clone());
                envs.insert("GEMINI_API_KEY".to_string(), key);
            } else {
                warnings.push("当前 Gemini 配置没有可用的 API Key，已跳过 GOOGLE_API_KEY / GEMINI_API_KEY。".to_string());
            }

            envs.insert("GEMINI_MODEL".to_string(), profile.model.clone());

            if let Some(endpoint) = profile.endpoint.as_ref().filter(|value| !value.trim().is_empty()) {
                envs.insert("GEMINI_BASE_URL".to_string(), endpoint.clone());
            }
        }
        "ollama" => {
            if let Some(endpoint) = profile.endpoint.as_ref().filter(|value| !value.trim().is_empty()) {
                envs.insert("OLLAMA_HOST".to_string(), endpoint.clone());
                envs.insert("OPENAI_BASE_URL".to_string(), openai_compatible_ollama_url(endpoint));
            } else {
                warnings.push("当前 Ollama 配置没有 endpoint，已跳过 OLLAMA_HOST。".to_string());
            }

            envs.insert("OPENAI_MODEL".to_string(), profile.model.clone());
        }
        _ => {
            if let Some(key) = api_key {
                envs.insert("MODEL_SWITCH_API_KEY".to_string(), key);
            }

            warnings.push(format!(
                "Provider '{}' 暂无专属环境变量模板，已仅导出 MODEL_SWITCH_* 通用变量。",
                profile.provider
            ));
        }
    }

    envs
}

fn resolve_api_key(profile: &Profile, warnings: &mut Vec<String>) -> Option<String> {
    let Some(reference) = profile.api_key_ref.as_ref().filter(|value| !value.trim().is_empty()) else {
        return None;
    };

    let account = reference
        .strip_prefix("keychain://")
        .unwrap_or(reference.as_str());

    match keychain::get_credentials(account) {
        Ok(value) => Some(value),
        Err(err) => {
            warnings.push(format!("读取 Keychain 中的 API Key 失败: {}", err));
            None
        }
    }
}

fn sync_claude_code(profile: &Profile, warnings: &mut Vec<String>) -> Result<(), String> {
    // 规范化 provider 名称（去除空格，转小写）
    let provider = profile.provider.trim().to_lowercase();
    
    eprintln!("🔍 同步 Claude Code: provider='{}', normalized='{}'", profile.provider, provider);
    
    if provider != "anthropic" {
        warnings.push(format!(
            "当前配置不是 Anthropic provider (当前：'{}'，期望：'anthropic')，Claude Code 只同步 shell/launchctl 环境，不改 ~/.claude/settings.json。",
            profile.provider
        ));
        return Ok(());
    }
    
    eprintln!("✅ Provider 匹配成功，开始同步 Claude Code 配置...");

    let Some(home_dir) = dirs::home_dir() else {
        warnings.push("无法确定用户主目录，已跳过 Claude Code settings 同步。".to_string());
        return Ok(());
    };

    let claude_dir = home_dir.join(".claude");
    fs::create_dir_all(&claude_dir)
        .map_err(|e| format!("Failed to create Claude settings directory: {}", e))?;

    let settings_path = claude_dir.join("settings.json");
    let mut root = read_json_object(&settings_path, warnings);
    root.insert("model".to_string(), Value::String(profile.model.clone()));

    let content = serde_json::to_string_pretty(&Value::Object(root))
        .map_err(|e| format!("Failed to serialize Claude settings: {}", e))?;
    fs::write(&settings_path, content)
        .map_err(|e| format!("Failed to write Claude settings: {}", e))?;

    Ok(())
}

fn read_json_object(path: &Path, warnings: &mut Vec<String>) -> Map<String, Value> {
    if !path.exists() {
        return Map::new();
    }

    match fs::read_to_string(path) {
        Ok(content) => match serde_json::from_str::<Value>(&content) {
            Ok(Value::Object(map)) => map,
            Ok(_) => {
                warnings.push(format!("{} 不是 JSON 对象，已使用空对象覆盖。", path.display()));
                Map::new()
            }
            Err(err) => {
                warnings.push(format!("解析 {} 失败({})，已使用空对象覆盖。", path.display(), err));
                Map::new()
            }
        },
        Err(err) => {
            warnings.push(format!("读取 {} 失败({})，已使用空对象覆盖。", path.display(), err));
            Map::new()
        }
    }
}

fn sync_launchctl(envs: &BTreeMap<String, String>, warnings: &mut Vec<String>) {
    for &key in managed_keys() {
        let result = if let Some(value) = envs.get(key) {
            Command::new("launchctl").args(["setenv", key, value]).status()
        } else {
            Command::new("launchctl").args(["unsetenv", key]).status()
        };

        match result {
            Ok(status) if status.success() => {}
            Ok(status) => warnings.push(format!("launchctl 更新 {} 失败，退出码: {}", key, status)),
            Err(err) => warnings.push(format!("执行 launchctl 更新 {} 失败: {}", key, err)),
        }
    }
}

fn write_env_file(path: &Path, envs: &BTreeMap<String, String>) -> Result<(), String> {
    let mut lines = vec![
        "# Generated by Model Switch".to_string(),
        "# Restart the target app or open a new shell to pick up changes.".to_string(),
        String::new(),
    ];

    for (key, value) in envs {
        lines.push(format!("export {}={}", key, shell_quote(value)));
    }

    fs::write(path, format!("{}\n", lines.join("\n")))
        .map_err(|e| format!("Failed to write env file {}: {}", path.display(), e))
}

fn ensure_shell_init() -> Result<(), String> {
    let model_switch_dir = get_model_switch_dir()?;
    let init_path = model_switch_dir.join("shell-init.sh");
    let init_content = format!(
        "#!/bin/sh\nif [ -f \"{env_path}\" ]; then\n  . \"{env_path}\"\nfi\n",
        env_path = model_switch_dir.join("current.env").display()
    );

    fs::write(&init_path, init_content)
        .map_err(|e| format!("Failed to write shell init file: {}", e))?;

    for file_name in [".zshrc", ".bashrc"] {
        ensure_source_block(&expand_path(&format!("~/{}", file_name)), &init_path)?;
    }

    Ok(())
}

fn ensure_source_block(shell_rc_path: &Path, init_path: &Path) -> Result<(), String> {
    let block = format!(
        "{start}\n[ -f \"{init}\" ] && . \"{init}\"\n{end}\n",
        start = SHELL_INIT_MARKER_START,
        init = init_path.display(),
        end = SHELL_INIT_MARKER_END,
    );

    let existing = fs::read_to_string(shell_rc_path).unwrap_or_default();
    let updated = if let Some(start) = existing.find(SHELL_INIT_MARKER_START) {
        if let Some(end_relative) = existing[start..].find(SHELL_INIT_MARKER_END) {
            let end = start + end_relative + SHELL_INIT_MARKER_END.len();
            let mut next = String::new();
            next.push_str(&existing[..start]);
            if !next.ends_with('\n') && !next.is_empty() {
                next.push('\n');
            }
            next.push_str(&block);

            let suffix = &existing[end..];
            if !suffix.starts_with('\n') && !suffix.is_empty() {
                next.push('\n');
            }
            next.push_str(suffix.trim_start_matches('\n'));
            next
        } else {
            append_block(existing, &block)
        }
    } else {
        append_block(existing, &block)
    };

    fs::write(shell_rc_path, updated)
        .map_err(|e| format!("Failed to update {}: {}", shell_rc_path.display(), e))
}

fn managed_keys() -> &'static [&'static str] {
    &[
        "ANTHROPIC_API_KEY",
        "ANTHROPIC_BASE_URL",
        "ANTHROPIC_MODEL",
        "OPENAI_API_KEY",
        "OPENAI_BASE_URL",
        "OPENAI_MODEL",
        "GOOGLE_API_KEY",
        "GEMINI_API_KEY",
        "GEMINI_BASE_URL",
        "GEMINI_MODEL",
        "OLLAMA_HOST",
        "MODEL_SWITCH_API_KEY",
        "MODEL_SWITCH_ENDPOINT",
        "MODEL_SWITCH_MODEL",
        "MODEL_SWITCH_PROFILE_ID",
        "MODEL_SWITCH_PROFILE_NAME",
        "MODEL_SWITCH_PROVIDER",
    ]
}

fn get_model_switch_dir() -> Result<PathBuf, String> {
    Ok(config::get_config_dir())
}

fn expand_path(path: &str) -> PathBuf {
    if path == "~" {
        return dirs::home_dir().unwrap_or_else(|| PathBuf::from(path));
    }

    if let Some(stripped) = path.strip_prefix("~/") {
        if let Some(home_dir) = dirs::home_dir() {
            return home_dir.join(stripped);
        }
    }

    PathBuf::from(path)
}

fn shell_quote(value: &str) -> String {
    format!("'{}'", value.replace('\'', "'\"'\"'"))
}

fn openai_compatible_ollama_url(endpoint: &str) -> String {
    let trimmed = endpoint.trim_end_matches('/');
    if trimmed.ends_with("/v1") {
        trimmed.to_string()
    } else {
        format!("{}/v1", trimmed)
    }
}

fn append_block(mut existing: String, block: &str) -> String {
    if !existing.ends_with('\n') && !existing.is_empty() {
        existing.push('\n');
    }
    existing.push('\n');
    existing.push_str(block);
    existing
}
