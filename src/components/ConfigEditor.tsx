import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Profile {
  id: string;
  name: string;
  provider: string;
  model: string;
  api_key_ref?: string;
  endpoint?: string;
}

interface ProfileFormData extends Partial<Profile> {
  apiKey?: string;
}

interface ConfigEditorProps {
  onProfileAdded: () => void;
  onClose: () => void;
  editingProfile?: Profile | null;
}

const PROVIDERS = [
  { value: "anthropic", label: "Claude (Anthropic)" },
  { value: "google", label: "Gemini (Google)" },
  { value: "openai", label: "OpenAI" },
  { value: "ollama", label: "Ollama (本地)" },
  { value: "openrouter", label: "OpenRouter" },
  { value: "custom", label: "自定义 API" },
];

export function ConfigEditor({ onProfileAdded, onClose, editingProfile }: ConfigEditorProps) {
  const [formData, setFormData] = useState<ProfileFormData>(
    editingProfile ? { ...editingProfile } : {
      id: "",
      name: "",
      provider: "anthropic",
      model: "",
      endpoint: "",
    }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!editingProfile;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      if (!formData.id || !formData.name || !formData.model) {
        throw new Error("请填写必填项");
      }

      const apiKey = formData.apiKey?.trim();
      let apiKeyRef = formData.api_key_ref;

      if (apiKey) {
        const account = `${formData.provider || "provider"}-${formData.id}-api-key`;
        await invoke("save_credentials", {
          account,
          password: apiKey,
        });
        apiKeyRef = `keychain://${account}`;
      }

      const profilePayload = {
        id: formData.id,
        name: formData.name,
        provider: formData.provider,
        model: formData.model,
        endpoint: formData.endpoint?.trim() || undefined,
        api_key_ref: apiKeyRef,
      };

      if (isEditing) {
        await invoke("update_profile", { profile: profilePayload });
      } else {
        await invoke("add_profile", { profile: profilePayload });
      }
      onProfileAdded();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? "编辑配置" : "添加新配置"}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="config-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="id">配置 ID *</label>
            <input
              id="id"
              type="text"
              value={formData.id || ""}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              placeholder="例如：claude-work"
              required
              disabled={isEditing}
              className={isEditing ? "disabled" : ""}
            />
            {isEditing && <small className="form-hint">ID 不可修改</small>}
          </div>

          <div className="form-group">
            <label htmlFor="name">配置名称 *</label>
            <input
              id="name"
              type="text"
              value={formData.name || ""}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="例如：工作 - Claude"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="provider">服务提供商 *</label>
            <select
              id="provider"
              value={formData.provider}
              onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
            >
              {PROVIDERS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="model">模型名称 *</label>
            <input
              id="model"
              type="text"
              value={formData.model || ""}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              placeholder="例如：claude-sonnet-4-5-20250929"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endpoint">API 端点 (可选)</label>
            <input
              id="endpoint"
              type="url"
              value={formData.endpoint || ""}
              onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
              placeholder="例如：http://localhost:11434"
            />
            <small className="form-hint">本地模型 (如 Ollama) 需要填写此项</small>
          </div>

          <div className="form-group">
            <label htmlFor="apiKey">API Key (可选)</label>
            <input
              id="apiKey"
              type="password"
              value={formData.apiKey || ""}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              placeholder={isEditing ? "留空表示保持现有 Key 不变" : "例如：sk-..."}
              autoComplete="off"
            />
            <small className="form-hint">
              保存后会写入 macOS Keychain，不会明文存到配置文件。
            </small>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "保存中..." : "保存"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
