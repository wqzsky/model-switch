use crate::models::{Config, Profile};
use serde_yaml;
use std::fs;
use std::path::PathBuf;

pub fn get_config_dir() -> PathBuf {
    // 优先使用 ~/.config/model-switch/
    dirs::config_dir()
        .map(|p| p.join("model-switch"))
        .unwrap_or_else(|| {
            // Fallback: 使用用户主目录
            dirs::home_dir()
                .map(|p| p.join(".config").join("model-switch"))
                .unwrap_or_else(|| PathBuf::from("./model-switch"))
        })
}

pub fn get_config_path() -> PathBuf {
    get_config_dir().join("config.yaml")
}

pub fn load_config() -> Result<Config, String> {
    let path = get_config_path();
    
    if !path.exists() {
        // 创建默认配置
        let config = Config::default();
        save_config(&config)?;
        return Ok(config);
    }
    
    let content = fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read config: {}", e))?;
    
    serde_yaml::from_str(&content)
        .map_err(|e| format!("Failed to parse config: {}", e))
}

pub fn save_config(config: &Config) -> Result<(), String> {
    let dir = get_config_dir();
    fs::create_dir_all(&dir).unwrap();
    
    let content = serde_yaml::to_string(config)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;
    
    fs::write(get_config_path(), content)
        .map_err(|e| format!("Failed to write config: {}", e))
}

pub fn get_active_profile(config: &Config) -> Option<&Profile> {
    config.profiles.iter().find(|p| p.id == config.active_profile)
}
