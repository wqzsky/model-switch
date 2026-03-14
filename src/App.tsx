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
  const [showSettings, setShowSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [showClaude, setShowClaude] = useState(true);
  const [showOpenClaw, setShowOpenClaw] = useState(true);

  useEffect(() => {
    loadConfig();
    loadSettings();
  }, []);

  function loadSettings() {
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const savedFontSize = localStorage.getItem("fontSize") as "small" | "medium" | "large" | null;
    const savedShowClaude = localStorage.getItem("showClaude");
    const savedShowOpenClaw = localStorage.getItem("showOpenClaw");
    if (savedTheme) setTheme(savedTheme);
    if (savedFontSize) setFontSize(savedFontSize);
    if (savedShowClaude !== null) setShowClaude(savedShowClaude === "true");
    if (savedShowOpenClaw !== null) setShowOpenClaw(savedShowOpenClaw === "true");
  }

  function saveSettings() {
    localStorage.setItem("theme", theme);
    localStorage.setItem("fontSize", fontSize);
    localStorage.setItem("showClaude", showClaude.toString());
    localStorage.setItem("showOpenClaw", showOpenClaw.toString());
    document.documentElement.className = theme;
    document.documentElement.style.fontSize = fontSize === "small" ? "12px" : fontSize === "large" ? "16px" : "14px";
  }

  async function loadConfig() {
    try {
      const result = await invoke<Profile[]>("list_profiles");
      setProfiles(result);
      if (result.length > 0) {
        setActiveProfile(result[0].id);
      }
    } catch (error) {
      console.error("Failed to load config:", error);
      setWarningMessage("加载配置失败");
    } finally {
      setLoading(false);
    }
  }

  async function switchProfile(profileId: string) {
    try {
      await invoke("switch_profile", { profileId });
      setActiveProfile(profileId);
    } catch (error) {
      console.error("Failed to switch profile:", error);
    }
  }

  async function deleteProfile(profileId: string) {
    try {
      await invoke("delete_profile", { profileId });
      loadProfiles();
      setDeletingProfile(null);
    } catch (error) {
      console.error("Failed to delete profile:", error);
    }
  }

  async function loadProfiles() {
    try {
      const result = await invoke<Profile[]>("list_profiles");
      setProfiles(result);
    } catch (error) {
      console.error("Failed to load profiles:", error);
    }
  }

  async function handleOpenClaudeCode() {
    try {
      await invoke("open_claude_code");
    } catch (error) {
      setWarningMessage("启动 Claude Code 失败：" + error);
    }
  }

  async function handleOpenOpenClaw() {
    try {
      await invoke("open_claude_desktop");
    } catch (error) {
      setWarningMessage("启动 OpenClaw 失败：" + error);
    }
  }

  function startEdit(profile: Profile) {
    setEditingProfile(profile);
    setShowEditor(true);
  }

  const [expandedProviders, setExpandedProviders] = useState<Set<string>>(new Set());

  // 初始化：展开第一个 provider
  useEffect(() => {
    if (profiles.length > 0 && expandedProviders.size === 0) {
      const firstProvider = profiles[0].provider;
      setExpandedProviders(new Set([firstProvider]));
    }
  }, [profiles]);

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

  if (loading) {
    return <div className="app loading">加载中...</div>;
  }

  return (
    <div className="app">
      <main className="app-main">
        <section className="profile-section">
          <div className="toolbar">
            <div className="toolbar-left">
              {showClaude && (
                <button 
                  className="btn btn-sm"
                  onClick={handleOpenClaudeCode}
                  title="启动 Claude Code (使用当前配置)"
                >
                  Claude
                </button>
              )}
              {showOpenClaw && (
                <button 
                  className="btn btn-sm"
                  onClick={handleOpenOpenClaw}
                  title="打开 OpenClaw (使用当前配置)"
                >
                  OpenClaw
                </button>
              )}
            </div>
            <div className="toolbar-right">
              <button 
                className="btn btn-sm btn-ghost"
                onClick={() => setShowSettings(true)}
                title="界面设置"
              >
                ⚙️ 设置
              </button>
              <button 
                className="btn btn-sm btn-ghost"
                onClick={() => setShowEditor(true)}
              >
                + 新建
              </button>
              <button 
                className="btn btn-sm btn-ghost"
                onClick={() => setShowImportExport(true)}
              >
                导入/导出
              </button>
            </div>
          </div>

          {statusMessage && <div className="success-message">{statusMessage}</div>}
          {warningMessage && <div className="error-message">{warningMessage}</div>}

          {profiles.length === 0 ? (
            <div className="empty-state">
              <p>暂无配置</p>
              <button className="btn" onClick={() => setShowEditor(true)}>
                + 添加配置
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
                  <div 
                    className="provider-group-header" 
                    onClick={() => toggleProvider(provider)}
                  >
                    <span className="provider-group-name">{provider}</span>
                    <span className="provider-expand-icon">
                      {expandedProviders.has(provider) ? '▼' : '▶'}
                    </span>
                  </div>
                  <div className={`provider-profiles ${expandedProviders.has(provider) ? 'expanded' : ''}`}>
                    <div className="profile-list">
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
                              <span className="provider-badge">{profile.provider}</span>
                            </div>
                            <div className="profile-details">
                              <p className="model-name">{profile.model}</p>
                              {profile.endpoint && (
                                <p className="endpoint">{profile.endpoint}</p>
                              )}
                            </div>
                            {activeProfile === profile.id && (
                              <span className="active-indicator">Active</span>
                            )}
                          </div>
                          <div className="profile-actions">
                            <button 
                              className="btn-icon btn-edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(profile);
                              }}
                              title="编辑"
                            >
                              ✏️
                            </button>
                            <button 
                              className="btn-icon btn-delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingProfile(profile);
                              }}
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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        Model Switch v0.1.0
      </footer>

      {showEditor && (
        <ConfigEditor 
          onProfileAdded={() => {
            loadProfiles();
            loadConfig();
            setShowEditor(false);
            setEditingProfile(null);
          }}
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
            <div className="modal-header">
              <h2>确认删除</h2>
              <button className="close-btn" onClick={() => setDeletingProfile(null)}>×</button>
            </div>
            <p>确定要删除配置 <strong>"{deletingProfile.name}"</strong> 吗？</p>
            <div className="form-actions">
              <button 
                className="btn" 
                onClick={() => setDeletingProfile(null)}
              >
                取消
              </button>
              <button 
                className="btn" 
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
            loadProfiles();
            loadConfig();
            setShowImportExport(false);
          }}
          onClose={() => setShowImportExport(false)}
        />
      )}

      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚙️ 设置</h2>
              <button className="close-btn" onClick={() => setShowSettings(false)}>×</button>
            </div>
            
            <div className="config-form">
              <div className="settings-section">
                <h3>界面显示</h3>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={showClaude} 
                      onChange={(e) => setShowClaude(e.target.checked)}
                    />
                    <span>显示 Claude 按钮</span>
                  </label>
                </div>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={showOpenClaw} 
                      onChange={(e) => setShowOpenClaw(e.target.checked)}
                    />
                    <span>显示 OpenClaw 按钮</span>
                  </label>
                </div>
              </div>
              
              <div className="settings-section">
                <h3>外观</h3>
                <div className="form-group">
                  <label>主题</label>
                  <div className="theme-selector">
                    <button 
                      className={`theme-btn ${theme === "dark" ? "active" : ""}`}
                      onClick={() => setTheme("dark")}
                    >
                      🌙 深色
                    </button>
                    <button 
                      className={`theme-btn ${theme === "light" ? "active" : ""}`}
                      onClick={() => setTheme("light")}
                    >
                      ☀️ 浅色
                    </button>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>字体大小</label>
                  <div className="font-size-selector">
                    <button 
                      className={`size-btn ${fontSize === "small" ? "active" : ""}`}
                      onClick={() => setFontSize("small")}
                    >
                      小
                    </button>
                    <button 
                      className={`size-btn ${fontSize === "medium" ? "active" : ""}`}
                      onClick={() => setFontSize("medium")}
                    >
                      中
                    </button>
                    <button 
                      className={`size-btn ${fontSize === "large" ? "active" : ""}`}
                      onClick={() => setFontSize("large")}
                    >
                      大
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="form-actions">
                <button className="btn" onClick={() => setShowSettings(false)}>取消</button>
                <button className="btn btn-primary" onClick={() => { saveSettings(); setShowSettings(false); }}>保存</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
