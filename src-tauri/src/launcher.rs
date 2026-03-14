use crate::config;
use std::process::Command;

pub fn open_claude_code() -> Result<String, String> {
    let env_file = get_env_file_path()?;

    // 使用交互式 shell 并加载环境变量
    Command::new("zsh")
        .args([
            "-i", "-c", 
            &format!("source '{}' && claude", env_file.display())
        ])
        .spawn()
        .map_err(|e| format!("Failed to start Claude Code: {}", e))?;

    Ok("Claude Code started".to_string())
}

pub fn open_claude_desktop() -> Result<String, String> {
    Command::new("open")
        .arg("-a")
        .arg("Claude")
        .spawn()
        .map_err(|e| format!("Failed to open Claude Desktop: {}", e))?;

    Ok("Claude Desktop opened".to_string())
}

pub fn open_cursor() -> Result<String, String> {
    Command::new("open")
        .arg("-a")
        .arg("Cursor")
        .spawn()
        .map_err(|e| format!("Failed to open Cursor: {}", e))?;

    Ok("Cursor opened".to_string())
}

pub fn open_vscode() -> Result<String, String> {
    Command::new("open")
        .arg("-a")
        .arg("Visual Studio Code")
        .spawn()
        .map_err(|e| format!("Failed to open VS Code: {}", e))?;

    Ok("VS Code opened".to_string())
}

fn get_env_file_path() -> Result<std::path::PathBuf, String> {
    let config_dir = config::get_config_dir();
    let env_file = config_dir.join("current.env");

    if !env_file.exists() {
        return Err("No active configuration. Please switch to a profile first.".to_string());
    }

    Ok(env_file)
}