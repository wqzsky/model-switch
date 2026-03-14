use crate::config;
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

fn get_secrets_path() -> PathBuf {
    config::get_config_dir().join("secrets.json")
}

fn load_secrets() -> HashMap<String, String> {
    let path = get_secrets_path();
    if !path.exists() {
        return HashMap::new();
    }
    
    match fs::read_to_string(&path) {
        Ok(content) => serde_json::from_str(&content).unwrap_or_default(),
        Err(_) => HashMap::new(),
    }
}

fn save_secrets(secrets: &HashMap<String, String>) -> Result<(), String> {
    let dir = config::get_config_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create config dir: {}", e))?;
    
    let content = serde_json::to_string_pretty(secrets)
        .map_err(|e| format!("Failed to serialize secrets: {}", e))?;
    
    fs::write(get_secrets_path(), content)
        .map_err(|e| format!("Failed to write secrets: {}", e))
}

pub fn save_credentials(account: &str, password: &str) -> Result<(), String> {
    let mut secrets = load_secrets();
    secrets.insert(account.to_string(), password.to_string());
    save_secrets(&secrets)
}

pub fn get_credentials(account: &str) -> Result<String, String> {
    let secrets = load_secrets();
    secrets
        .get(account)
        .cloned()
        .ok_or_else(|| format!("Credential '{}' not found", account))
}

pub fn delete_credentials(account: &str) -> Result<(), String> {
    let mut secrets = load_secrets();
    secrets.remove(account);
    save_secrets(&secrets)
}