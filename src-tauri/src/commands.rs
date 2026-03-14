use crate::config::{load_config, save_config};
use crate::keychain;
use crate::launcher;
use crate::models::{ApplyResult, Config, Profile};
use crate::sync;
use tauri::command;

#[command]
pub fn open_claude_code() -> Result<String, String> {
    launcher::open_claude_code()
}

#[command]
pub fn open_claude_desktop() -> Result<String, String> {
    launcher::open_claude_desktop()
}

#[command]
pub fn open_cursor() -> Result<String, String> {
    launcher::open_cursor()
}

#[command]
pub fn open_vscode() -> Result<String, String> {
    launcher::open_vscode()
}

#[command]
pub fn list_profiles() -> Result<Vec<Profile>, String> {
    let config = load_config()?;
    Ok(config.profiles)
}

#[command]
pub fn get_config() -> Result<Config, String> {
    let config = load_config()?;
    if let Some(profile) = get_active_profile(&config) {
        let _ = sync::apply_profile(&config, &profile);
    }
    Ok(config)
}

#[command]
pub fn save_sync_settings(custom_env_path: Option<String>) -> Result<ApplyResult, String> {
    let mut config = load_config()?;
    config.custom_env_path = custom_env_path.filter(|path| !path.trim().is_empty());
    save_config(&config)?;

    if let Some(profile) = get_active_profile(&config) {
        return sync::apply_profile(&config, &profile);
    }

    Ok(empty_apply_result())
}

#[command]
pub fn switch_profile(profile_id: String) -> Result<ApplyResult, String> {
    let mut config = load_config()?;
    
    // 验证 profile 存在
    let Some(profile) = config.profiles.iter().find(|p| p.id == profile_id).cloned() else {
        return Err(format!("Profile '{}' not found", profile_id));
    };
    
    config.active_profile = profile_id;
    save_config(&config)?;
    sync::apply_profile(&config, &profile)
}

#[command]
pub fn add_profile(profile: Profile) -> Result<(), String> {
    let mut config = load_config()?;
    
    // 检查 ID 是否已存在
    if config.profiles.iter().any(|p| p.id == profile.id) {
        return Err(format!("Profile '{}' already exists", profile.id));
    }
    
    let profile_to_apply = profile.clone();
    let is_first_profile = config.profiles.is_empty();
    config.profiles.push(profile);

    if is_first_profile {
        config.active_profile = profile_to_apply.id.clone();
    }

    save_config(&config)?;

    if config.active_profile == profile_to_apply.id {
        let _ = sync::apply_profile(&config, &profile_to_apply);
    }

    Ok(())
}

#[command]
pub fn update_profile(profile: Profile) -> Result<(), String> {
    let mut config = load_config()?;
    
    if let Some(existing) = config.profiles.iter_mut().find(|p| p.id == profile.id) {
        *existing = profile.clone();
        save_config(&config)?;

        if config.active_profile == profile.id {
            let _ = sync::apply_profile(&config, &profile);
        }

        return Ok(());
    }
    
    Err(format!("Profile '{}' not found", profile.id))
}

#[command]
pub fn delete_profile(profile_id: String) -> Result<(), String> {
    let mut config = load_config()?;
    
    let initial_len = config.profiles.len();
    config.profiles.retain(|p| p.id != profile_id);
    
    if config.profiles.len() == initial_len {
        return Err(format!("Profile '{}' not found", profile_id));
    }
    
    // 如果删除的是当前激活的 profile，重置 active_profile
    let was_active = config.active_profile == profile_id;
    if was_active {
        config.active_profile = config.profiles.first().map(|p| p.id.clone()).unwrap_or_default();
    }
    
    save_config(&config)?;

    if was_active {
        if let Some(profile) = get_active_profile(&config) {
            let _ = sync::apply_profile(&config, &profile);
        }
    }

    Ok(())
}

#[command]
pub fn save_credentials(account: String, password: String) -> Result<(), String> {
    keychain::save_credentials(&account, &password)
}

#[command]
pub fn get_credentials(account: String) -> Result<String, String> {
    keychain::get_credentials(&account)
}

fn get_active_profile(config: &Config) -> Option<Profile> {
    config
        .profiles
        .iter()
        .find(|profile| profile.id == config.active_profile)
        .cloned()
}

fn empty_apply_result() -> ApplyResult {
    ApplyResult {
        applied_targets: Vec::new(),
        warnings: Vec::new(),
    }
}
