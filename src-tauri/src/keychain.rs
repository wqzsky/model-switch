use security_framework::passwords::{
    get_generic_password, set_generic_password, delete_generic_password,
};

const SERVICE_NAME: &str = "model-switch";

pub fn save_credentials(account: &str, password: &str) -> Result<(), String> {
    set_generic_password(SERVICE_NAME, account, password.as_bytes())
        .map_err(|e| format!("Keychain error: {}", e))
}

pub fn get_credentials(account: &str) -> Result<String, String> {
    let password = get_generic_password(SERVICE_NAME, account)
        .map_err(|e| format!("Keychain error: {}", e))?;
    
    String::from_utf8(password)
        .map_err(|e| format!("Invalid encoding: {}", e))
}

pub fn delete_credentials(account: &str) -> Result<(), String> {
    delete_generic_password(SERVICE_NAME, account)
        .map_err(|e| format!("Keychain error: {}", e))
}
