// ============================================================================
// LOCAL VAULT JSON BACKUP & RESTORE MODULE (ZERO TRACKING, OFFLINE-FIRST)
// ============================================================================
// Features:
// 1. Export active Saved Projects as portable JSON or raw AES-256-GCM .enc.json.
// 2. Import & validate JSON backups with strict XSS/schema sanitization preview.
// 3. Trigger local IndexedDB + localStorage 5-Layer Safety Snapshot on demand.
// ============================================================================

import React, { useState, useRef } from "react";
import { Download, Upload, ShieldCheck, Database, AlertTriangle, CheckCircle2, FileJson, Lock } from "lucide-react";
import type { SavedBarcodeProject, ProjectCategory, VaultLockStatus } from "./ProjectsDashboard";
import { exportEncryptedVaultRawJson, VAULT_STORAGE_KEY } from "../lib/vaultCrypto";
import { sanitizeBarcodeInput, stripDangerousCharacters } from "../lib/sanitizer";
import { sanitizeRetailStickerConfig } from "../lib/retailSticker";
import { createSafetyBackup, getISTTimestamp } from "../lib/safetyBackup";

interface VaultJsonBackupProps {
  isDarkMode: boolean;
  projects: SavedBarcodeProject[];
  vaultStatus: VaultLockStatus;
  onImportProjects: (imported: SavedBarcodeProject[]) => void;
  showToast: (msg: string) => void;
}

const VALID_CATEGORIES: ProjectCategory[] = [
  "Retail SKU",
  "QR Campaign",
  "Warehouse & Logistics",
  "Payment & Wi-Fi",
  "Custom",
];

const LAST_BACKUP_META_KEY = "barcoderProLastJsonBackupIST";

interface RestorePreview {
  fileName: string;
  validProjects: SavedBarcodeProject[];
  skippedCount: number;
  sanitizedCount: number;
}

export const VaultJsonBackup: React.FC<VaultJsonBackupProps> = ({
  isDarkMode,
  projects,
  vaultStatus,
  onImportProjects,
  showToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [restorePreview, setRestorePreview] = useState<RestorePreview | null>(null);
  const [parseError, setParseError] = useState<string>("");
  const [isSnapshotting, setIsSnapshotting] = useState<boolean>(false);
  const [lastBackupIST, setLastBackupIST] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_BACKUP_META_KEY) || "";
    } catch {
      return "";
    }
  });

  const recordBackupTimestamp = () => {
    const stamp = getISTTimestamp();
    setLastBackupIST(stamp);
    try {
      localStorage.setItem(LAST_BACKUP_META_KEY, stamp);
    } catch {}
  };

  const triggerDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPortableJson = () => {
    if (vaultStatus.enabled && vaultStatus.locked) {
      showToast("Unlock your AES-256 Vault first to export plaintext JSON, or download Encrypted Backup.");
      return;
    }
    if (projects.length === 0) {
      showToast("Save at least one barcode project before exporting a backup.");
      return;
    }
    const payload = JSON.stringify(
      {
        app: "Barcoder Pro",
        format: "portable-projects-v1",
        exportedAt: new Date().toISOString(),
        exportedAtIST: getISTTimestamp(),
        count: projects.length,
        projects,
      },
      null,
      2
    );
    triggerDownload(payload, `BarcoderPro_Vault_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    recordBackupTimestamp();
    showToast(`Exported ${projects.length} project(s) to portable JSON.`);
  };

  const handleExportEncryptedEnvelope = () => {
    const raw = exportEncryptedVaultRawJson();
    if (!raw) {
      showToast("Enable Vault Lock first to export an AES-256-GCM encrypted backup.");
      return;
    }
    triggerDownload(raw, `BarcoderPro_Encrypted_Vault_${new Date().toISOString().slice(0, 10)}.enc.json`);
    recordBackupTimestamp();
    showToast("Downloaded encrypted AES-256-GCM vault backup.");
  };

  const handleCreateLocalSnapshot = async () => {
    if (vaultStatus.enabled && vaultStatus.locked) {
      showToast("Unlock the vault before taking a decrypted local snapshot.");
      return;
    }
    setIsSnapshotting(true);
    try {
      await createSafetyBackup(projects, VAULT_STORAGE_KEY);
      recordBackupTimestamp();
      showToast("Local 5-Layer IndexedDB safety snapshot saved.");
    } catch {
      showToast("Unable to write local browser snapshot.");
    } finally {
      setIsSnapshotting(false);
    }
  };

  const handleParseBackupFile = (file: File) => {
    setParseError("");
    setRestorePreview(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = String(ev.target?.result || "");
        const parsed = JSON.parse(text);
        if (parsed?.format === "encrypted-vault-v1") {
          setParseError("Encrypted .enc.json files cannot be merged directly. Unlock your original vault or export portable JSON.");
          return;
        }
        const candidates: unknown[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.projects)
            ? parsed.projects
            : [];

        if (candidates.length === 0) {
          setParseError("No barcode projects array found inside this JSON file.");
          return;
        }

        const validProjects: SavedBarcodeProject[] = [];
        let skippedCount = 0;
        let sanitizedCount = 0;

        for (const item of candidates) {
          if (!item || typeof item !== "object") {
            skippedCount++;
            continue;
          }
          const rec = item as Record<string, unknown>;
          if (typeof rec.data !== "string" || !rec.data.trim() || typeof rec.type !== "string" || !rec.type.trim()) {
            skippedCount++;
            continue;
          }
          const cleanType = stripDangerousCharacters(rec.type).trim().toUpperCase().slice(0, 32);
          const dataResult = sanitizeBarcodeInput(rec.data.trim(), cleanType);
          if (!dataResult.sanitized) {
            skippedCount++;
            continue;
          }
          if (!dataResult.isSafe || dataResult.sanitized !== rec.data.trim()) {
            sanitizedCount++;
          }
          const rawName = typeof rec.name === "string" ? stripDangerousCharacters(rec.name).trim() : "";
          const rawCat = typeof rec.category === "string" ? (rec.category as ProjectCategory) : "Custom";
          const ecc = typeof rec.qrErrorCorrectionLevel === "string" && ["L", "M", "Q", "H"].includes(rec.qrErrorCorrectionLevel)
            ? (rec.qrErrorCorrectionLevel as "L" | "M" | "Q" | "H")
            : "H";

          validProjects.push({
            id: typeof rec.id === "string" && rec.id.trim() ? rec.id.trim() : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: (rawName || dataResult.sanitized).slice(0, 80),
            category: VALID_CATEGORIES.includes(rawCat) ? rawCat : "Custom",
            data: dataResult.sanitized,
            type: cleanType,
            foregroundColor: typeof rec.foregroundColor === "string" && /^#[0-9a-fA-F]{3,8}$/.test(rec.foregroundColor) ? rec.foregroundColor : "#000000",
            backgroundColor: typeof rec.backgroundColor === "string" && /^#[0-9a-fA-F]{3,8}$/.test(rec.backgroundColor) ? rec.backgroundColor : "#ffffff",
            scaleFactor: typeof rec.scaleFactor === "number" && rec.scaleFactor >= 1 && rec.scaleFactor <= 10 ? rec.scaleFactor : 2,
            displayValue: typeof rec.displayValue === "boolean" ? rec.displayValue : true,
            qrErrorCorrectionLevel: ecc,
            qrFrameStyle: typeof rec.qrFrameStyle === "string" ? stripDangerousCharacters(rec.qrFrameStyle).slice(0, 32) : "none",
            qrFrameText: typeof rec.qrFrameText === "string" ? stripDangerousCharacters(rec.qrFrameText).slice(0, 40) : "SCAN ME",
            customLabelTag: typeof rec.customLabelTag === "string" ? stripDangerousCharacters(rec.customLabelTag).slice(0, 64) : "",
            retailSticker: rec.retailSticker ? sanitizeRetailStickerConfig(rec.retailSticker) : undefined,
            isFavorite: Boolean(rec.isFavorite),
            createdAt: typeof rec.createdAt === "number" ? rec.createdAt : Date.now(),
            updatedAt: typeof rec.updatedAt === "number" ? rec.updatedAt : Date.now(),
          });
        }

        if (validProjects.length === 0) {
          setParseError("All records in this JSON file failed barcode format validation.");
          return;
        }
        setRestorePreview({ fileName: file.name, validProjects, skippedCount, sanitizedCount });
      } catch {
        setParseError("Invalid JSON syntax. Please select a valid Barcoder Pro backup file.");
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = () => {
    if (!restorePreview || restorePreview.validProjects.length === 0) return;
    onImportProjects(restorePreview.validProjects);
    showToast(`Restored ${restorePreview.validProjects.length} project(s) into Vault.`);
    setRestorePreview(null);
  };

  return (
    <section
      aria-label="Local Vault JSON Backup and Restore"
      className={`w-full max-w-full min-w-0 rounded-2xl border p-4 sm:p-5 space-y-4 ${
        isDarkMode ? "bg-slate-900/70 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5 border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-500 uppercase tracking-wider">
            <Database className="w-3.5 h-3.5 shrink-0" />
            <span>Zero-Loss Backup &amp; Portability Center</span>
          </div>
          <h3 className={`text-base sm:text-lg font-extrabold mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Local Vault JSON Backup &amp; Schema Restore
          </h3>
          <p className={`text-xs mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Export or restore saved SKUs offline before clearing browser cache. Active records: <span className="font-bold">{projects.length}</span>
            {lastBackupIST ? ` • Last backup: ${lastBackupIST} IST` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportPortableJson}
            disabled={vaultStatus.enabled && vaultStatus.locked}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export JSON ({projects.length})</span>
          </button>

          {vaultStatus.enabled && (
            <button
              type="button"
              onClick={handleExportEncryptedEnvelope}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isDarkMode ? "bg-slate-950 border-amber-500/40 text-amber-300 hover:bg-slate-800" : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
              }`}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Export .enc.json</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCreateLocalSnapshot}
            disabled={isSnapshotting || (vaultStatus.enabled && vaultStatus.locked)}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800" : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
            <span>{isSnapshotting ? "Saving..." : "Save Safety Snapshot"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              handleParseBackupFile(file);
              e.target.value = "";
            }
          }}
        />
        <div className="flex items-center gap-2 text-xs min-w-0">
          <FileJson className="w-4 h-4 text-blue-500 shrink-0" />
          <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
            Select a Barcoder Pro JSON file to verify &amp; merge into your Saved Projects Vault.
          </span>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={vaultStatus.enabled && vaultStatus.locked}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>Choose JSON to Restore</span>
        </button>
      </div>

      {parseError && (
        <div role="alert" className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{parseError}</span>
        </div>
      )}

      {restorePreview && (
        <div className={`p-4 rounded-xl border space-y-3 ${isDarkMode ? "bg-slate-950 border-emerald-500/40" : "bg-emerald-50/70 border-emerald-300"}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 min-w-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Verified: {restorePreview.fileName}</span>
            </div>
            <div className="text-xs font-semibold">
              {restorePreview.validProjects.length} valid • {restorePreview.skippedCount} skipped • {restorePreview.sanitizedCount} sanitized
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmRestore}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
            >
              Merge {restorePreview.validProjects.length} Project(s) into Vault
            </button>
            <button
              type="button"
              onClick={() => setRestorePreview(null)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                isDarkMode ? "border-slate-700 text-slate-300" : "border-slate-300 text-slate-700"
              }`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
