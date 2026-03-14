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

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    try {
      const result = await invoke<AppConfig>("get_config");
      setProfiles(result.profiles);
      setActiveProfile(result.active_profile || "");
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

  async function handleOpenCursor() {
    try {
      await invoke("open_cursor");
    } catch (error) {
      setWarningMessage("启动 Cursor 失败：" + error);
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
              <button 
                className="btn btn-sm"
                onClick={handleOpenClaudeCode}
                title="启动 Claude Code (使用当前配置)"
              >
                Claude
              </button>
              <button 
                className="btn btn-sm"
                onClick={handleOpenCursor}
                title="打开 Cursor (使用当前配置)"
              >
                Cursor
              </button>
              <button 
                className="btn btn-sm"
                onClick={handleOpenOpenClaw}
                title="打开 OpenClaw (使用当前配置)"
              >
                OpenClaw
              </button>
            </div>
            <div className="toolbar-right">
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
    </div>
  );
}

export default App;
