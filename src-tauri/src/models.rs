use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProfileMetadata {
    pub compatible_with: Option<Vec<String>>,
    pub protocol: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Profile {
    pub id: String,
    pub name: String,
    pub provider: String,
    pub model: String,
    pub api_key_ref: Option<String>,
    pub endpoint: Option<String>,
    #[serde(default)]
    pub metadata: Option<ProfileMetadata>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Config {
    #[serde(default)]
    pub active_profile: String,
    #[serde(default)]
    pub profiles: Vec<Profile>,
    #[serde(default)]
    pub custom_env_path: Option<String>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            active_profile: String::new(),
            profiles: Vec::new(),
            custom_env_path: None,
        }
    }
}

#[derive(Debug, Serialize)]
pub struct ApplyResult {
    pub applied_targets: Vec<String>,
    pub warnings: Vec<String>,
}
