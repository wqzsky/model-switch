import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Profile } from "../types/profile";

interface ImportExportProps {
  onImported: () => void;
  onClose: () => void;
}

export function ImportExport({ onImported, onClose }: ImportExportProps) {
  const [mode, setMode] = useState<"import" | "export">("export");
  const [jsonText, setJsonText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleExport() {
    try {
      const profiles = await invoke<Profile[]>("list_profiles");
      const exportData = {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        profiles,
      };
      setJsonText(JSON.stringify(exportData, null, 2));
      setSuccess("导出成功！复制下方 JSON 保存为文件。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "导出失败");
    }
  }

  async function handleImport() {
    try {
      setError(null);
      const data = JSON.parse(jsonText);
      
      if (!data.profiles || !Array.isArray(data.profiles)) {
        throw new Error("无效的导入格式：缺少 profiles 数组");
      }

      let imported = 0;
      for (const profile of data.profiles) {
        if (!profile.id || !profile.name || !profile.model) {
          continue; // 跳过无效配置
        }
        
        try {
          // 检查是否已存在
          const existing = await invoke("list_profiles") as Profile[];
          if (existing.find(p => p.id === profile.id)) {
            // 更新现有配置
            await invoke("update_profile", { profile });
          } else {
            // 添加新配置
            await invoke("add_profile", { profile });
          }
          imported++;
        } catch (err) {
          console.error(`Failed to import ${profile.id}:`, err);
        }
      }

      setSuccess(`成功导入 ${imported} 个配置！`);
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : "导入失败");
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>导入/导出配置</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="import-export-tabs">
          <button
            className={`tab-btn ${mode === "export" ? "active" : ""}`}
            onClick={() => {
              setMode("export");
              setJsonText("");
              setSuccess(null);
              handleExport();
            }}
          >
            导出
          </button>
          <button
            className={`tab-btn ${mode === "import" ? "active" : ""}`}
            onClick={() => {
              setMode("import");
              setJsonText("");
              setSuccess(null);
            }}
          >
            导入
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {mode === "export" ? (
          <div className="export-section">
            <p className="text-muted">复制下方 JSON 保存为 .json 文件：</p>
            <textarea
              className="json-textarea"
              value={jsonText}
              readOnly
              rows={15}
              onClick={(e) => (e.target as HTMLTextAreaElement).select()}
            />
          </div>
        ) : (
          <div className="import-section">
            <p className="text-muted">粘贴之前导出的 JSON 内容：</p>
            <textarea
              className="json-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={15}
              placeholder='{"version": "1.0", "profiles": [...]}'
            />
            <button
              className="btn btn-primary btn-block"
              onClick={handleImport}
              disabled={!jsonText.trim()}
            >
              开始导入
            </button>
          </div>
        )}

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            完成
          </button>
        </div>
      </div>
    </div>
  );
}
