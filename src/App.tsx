import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ConfigEditor } from "./components/ConfigEditor";
import { ImportExport } from "./components/ImportExport";
import "./App.css";

interface Profile {
  id: string;
  name: string;
  provider: string;
  model: string;
  api_key_ref?: string;
  endpoint?: string;
}

interface AppConfig {
  active_profile: string;
  profiles: Profile[];
  custom_env_path?: string | null;
}

interface ApplyResult {
  applied_targets: string[];
  warnings: string[];
}

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfile] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [deletingProfile, setDeletingProfile] = useState<Profile | null>(null);
  const [showImportExport, setShowImportExport] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  const [customEnvPath, setCustomEnvPath] = useState("");
  const [savingSyncSettings, setSavingSyncSettings] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    try {
      const result = await invoke<AppConfig>("get_config");
      setProfiles(result.profiles);
      setActiveProfile(result.active_profile || "");
      setCustomEnvPath(result.custom_env_path || "");
    } catch (error) {
      console.error("Failed to load config:", error);
      setWarningMessage("加载配置失败，请检查本地配置文件。");
    } finally {
      setLoading(false);
    }
  }

  function showApplyFeedback(result: ApplyResult | null, successText: string) {
    setStatusMessage(successText);

    if (!result) {
      return;
    }

    const warnings = result.warnings.filter(Boolean);
    if (warnings.length > 0) {
      setWarningMessage(warnings.join(" "));
    } else if (result.applied_targets.length > 0) {
      setWarningMessage("配置已切换并同步");
    } else {
      setWarningMessage(null);
    }
  }

  const [expandedProviders, setExpandedProviders] = useState<Set<string>>(new Set());

  function getProviderName(provider: string): string {
    const names: Record<string, string> = {
      anthropic: 'Claude',
      openai: '百炼 Coding Plan',
      google: 'Google (Gemini)',
      openrouter: 'OpenRouter',
      ollama: 'Ollama (本地)',
      custom: '自定义',
    };
    return names[provider] || provider;
  }

  function toggleProvider(provider: string) {
    setExpandedProviders(prev => {
      const next = new Set(prev);
      if (next.has(provider)) {
        next.delete(provider);
      } else {
        next.add(provider);
      }
      return next;
    });
  }

  async function switchProfile(profileId: string) {
    try {
      const result = await invoke<ApplyResult>("switch_profile", { profileId });
      setActiveProfile(profileId);
      showApplyFeedback(result, "配置已切换并开始同步。");
    } catch (error) {
      console.error("Failed to switch profile:", error);
      setWarningMessage("切换配置失败，请查看控制台日志。");
    }
  }

  async function deleteProfile(profileId: string) {
    try {
      await invoke("delete_profile", { profileId });
      await loadConfig();
      setDeletingProfile(null);
      setStatusMessage("配置已删除。");
    } catch (error) {
      console.error("Failed to delete profile:", error);
      setWarningMessage("删除配置失败，请查看控制台日志。");
    }
  }

  function startEdit(profile: Profile) {
    setEditingProfile(profile);
    setShowEditor(true);
  }

  async function handleOpenClaudeCode() {
    try {
      await invoke("open_claude_code");
      setStatusMessage("正在启动 Claude Code...");
    } catch (error) {
      setWarningMessage("启动 Claude Code 失败: " + error);
    }
  }

  async function handleOpenClaudeDesktop() {
    try {
      await invoke("open_claude_desktop");
      setStatusMessage("正在打开 Claude Desktop...");
    } catch (error) {
      setWarningMessage("打开 Claude Desktop 失败: " + error);
    }
  }

  async function handleOpenCursor() {
    try {
      await invoke("open_cursor");
      setStatusMessage("正在打开 Cursor...");
    } catch (error) {
      setWarningMessage("打开 Cursor 失败: " + error);
    }
  }

  async function saveSyncSettings() {
    try {
      setSavingSyncSettings(true);
      const result = await invoke<ApplyResult>("save_sync_settings", {
        customEnvPath: customEnvPath.trim() || null,
      });
      setShowSyncSettings(false);
      await loadConfig();
      showApplyFeedback(result, "同步设置已保存。");
    } catch (error) {
      console.error("Failed to save sync settings:", error);
      setWarningMessage("保存同步设置失败，请查看控制台日志。");
    } finally {
      setSavingSyncSettings(false);
    }
  }

  if (loading) {
    return <div className="app loading">Loading...</div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔄 Model Switch</h1>
        <p className="subtitle">AI Model Configuration Manager</p>
      </header>

      <main className="app-main">
        <section className="profile-section">
            <div className="section-header">
            <div className="header-left">
              <button className="btn-open-app" onClick={handleOpenClaudeCode} title="启动 Claude Code (使用当前配置)">
                <span className="btn-icon-text">🦙 Claude</span>
              </button>
              <button className="btn-open-app btn-secondary-app" onClick={handleOpenCursor} title="打开 Cursor (使用当前配置)">
                <span className="btn-icon-text">◈ Cursor</span>
              </button>
            </div>
            <div className="header-actions">
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setShowSyncSettings(true)}
                title="同步设置"
              >
                ⚙️ 同步设置
              </button>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setShowImportExport(true)}
                title="导入/导出"
              >
                📁 导入/导出
              </button>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowEditor(true)}
              >
                + 添加配置
              </button>
            </div>
          </div>

          {statusMessage && <div className="success-message">{statusMessage}</div>}
          {warningMessage && <div className="error-message">{warningMessage}</div>}

          {profiles.length === 0 ? (
            <div className="empty-state">
              <p>暂无配置，点击右上角添加</p>
              <button className="btn btn-primary" onClick={() => setShowEditor(true)}>
                添加第一个配置
              </button>
            </div>
          ) : (
            <div className="provider-groups">
              {Object.entries(
                profiles.reduce<Record<string, Profile[]>>((acc, profile) => {
                  const provider = profile.provider;
                  if (!acc[provider]) acc[provider] = [];
                  acc[provider].push(profile);
                  return acc;
                }, {})
              ).map(([provider, providerProfiles]) => (
                <div key={provider} className="provider-group">
                  <div className="provider-group-header" onClick={() => toggleProvider(provider)}>
                    <span className="provider-group-name">{getProviderName(provider)}</span>
                    <span className="provider-expand-icon">{expandedProviders.has(provider) ? '▼' : '▶'}</span>
                  </div>
                  <div className={`provider-profiles ${expandedProviders.has(provider) ? 'expanded' : ''}`}>
                    {providerProfiles.map((profile) => (
                      <div
                        key={profile.id}
                        className={`profile-card ${
                          activeProfile === profile.id ? "active" : ""
                        }`}
                      >
                        <div className="profile-card-body" onClick={() => switchProfile(profile.id)}>
                          <div className="profile-header">
                            <h3>{profile.name}</h3>
                            <span className={`provider-badge provider-${profile.provider}`}>
                              {profile.provider === 'anthropic' && (
                                <img src="https://claude.ai/favicon.ico" alt="Claude" className="provider-icon" />
                              )}
                              {profile.provider === 'openai' && profile.endpoint?.includes('coding') && (
                                <img src="https://cursor.sh/favicon.ico" alt="Cursor" className="provider-icon" />
                              )}
                              {!profile.provider.match(/^(anthropic|openai)$/) && (
                                <span>{getProviderName(profile.provider)}</span>
                              )}
                            </span>
                          </div>
                          <div className="profile-details">
                            <p className="model-name">{profile.model}</p>
                            {profile.endpoint && (
                              <p className="endpoint">{profile.endpoint}</p>
                            )}
                          </div>
                          {activeProfile === profile.id && (
                            <span className="active-indicator">● Active</span>
                          )}
                        </div>
                        <div className="profile-actions">
                          <button 
                            className="btn-icon btn-edit"
                            onClick={() => startEdit(profile)}
                            title="编辑"
                          >
                            ✏️
                          </button>
                          <button 
                            className="btn-icon btn-delete"
                            onClick={() => setDeletingProfile(profile)}
                            title="删除"
                            disabled={activeProfile === profile.id}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>Model Switch v0.1.0 | 纯本地存储</p>
      </footer>

      {showEditor && (
        <ConfigEditor 
          onProfileAdded={loadConfig}
          onClose={() => {
            setShowEditor(false);
            setEditingProfile(null);
          }}
          editingProfile={editingProfile}
        />
      )}

      {deletingProfile && (
        <div className="modal-overlay" onClick={() => setDeletingProfile(null)}>
          <div className="modal-content modal-sm" onClick={(e) => e.stopPropagation()}>
            <h2>确认删除</h2>
            <p>确定要删除配置 <strong>"{deletingProfile.name}"</strong> 吗？</p>
            <p className="text-muted">此操作无法撤销。</p>
            <div className="form-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setDeletingProfile(null)}
              >
                取消
              </button>
              <button 
                className="btn btn-delete" 
                onClick={() => deleteProfile(deletingProfile.id)}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportExport && (
        <ImportExport
          onImported={() => {
            loadConfig();
            setShowImportExport(false);
          }}
          onClose={() => setShowImportExport(false)}
        />
      )}

      {showSyncSettings && (
        <div className="modal-overlay" onClick={() => setShowSyncSettings(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>同步设置</h2>
              <button className="close-btn" onClick={() => setShowSyncSettings(false)}>×</button>
            </div>

            <div className="config-form">
              <div className="form-group">
                <label htmlFor="customEnvPath">自定义环境文件路径 (可选)</label>
                <input
                  id="customEnvPath"
                  type="text"
                  value={customEnvPath}
                  onChange={(e) => setCustomEnvPath(e.target.value)}
                  placeholder="例如：~/.config/claude/current.env"
                />
                <small className="form-hint">
                  切换配置时，除了同步到 shell、launchctl、Claude Code 外，还会额外导出一份 env 文件到这里。
                </small>
              </div>

              <div className="form-group">
                <small className="form-hint">
                  Cursor 主要通过环境层生效，请在切换后重启 Cursor；Claude Code 会同步模型设置，并从环境变量读取 Key / Base URL。
                </small>
              </div>

              <div className="form-actions">
                <button className="btn btn-secondary" onClick={() => setShowSyncSettings(false)}>
                  取消
                </button>
                <button className="btn btn-primary" onClick={saveSyncSettings} disabled={savingSyncSettings}>
                  {savingSyncSettings ? "保存中..." : "保存并重新同步"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
