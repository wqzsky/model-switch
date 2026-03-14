#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod config;
mod keychain;
mod launcher;
mod models;
mod sync;

use commands::*;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            get_config,
            list_profiles,
            save_sync_settings,
            switch_profile,
            add_profile,
            update_profile,
            delete_profile,
            save_credentials,
            get_credentials,
            open_claude_code,
            open_claude_desktop,
            open_cursor,
            open_vscode
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
