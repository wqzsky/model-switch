use crate::config;
use std::process::Command;

pub fn open_claude_code() -> Result<String, String> {
    let env_file = get_env_file_path()?;

    // 使用 AppleScript 打开 iTerm2 并执行命令，确保环境变量正确加载
    let script = format!(
        r#"tell application "iTerm"
            activate
            create window with default profile
            select first window
            tell current session of current window
                write text ". '{}'"
                delay 0.5
                write text "echo '=== Model Switch 配置 ==='"
                write text "echo \"Model: $ANTHROPIC_MODEL\""
                write text "echo \"URL: $ANTHROPIC_BASE_URL\""
                delay 0.5
                write text "claude"
            end tell
        end tell"#,
        escape_path_for_applescript(&env_file)
    );

    Command::new("osascript")
        .arg("-e")
        .arg(&script)
        .spawn()
        .map_err(|e| format!("Failed to start Claude Code: {}", e))?;

    Ok("Claude Code started".to_string())
}

pub fn open_claude_desktop() -> Result<String, String> {
    // OpenClaw 是命令行工具，使用 iTerm2 打开
    let script = r#"tell application "iTerm"
        activate
        create window with default profile
        select first window
        tell current session of current window
            write text "openclaw"
        end tell
    end tell"#;

    Command::new("osascript")
        .arg("-e")
        .arg(script)
        .spawn()
        .map_err(|e| format!("Failed to start OpenClaw: {}", e))?;

    Ok("OpenClaw started".to_string())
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

/// Escape path for safe interpolation in AppleScript
/// Prevents command injection by escaping single quotes
fn escape_path_for_applescript(path: &std::path::Path) -> String {
    path.to_string_lossy()
        .replace('\'', "\\'")  // Escape single quotes
        .to_string()
}