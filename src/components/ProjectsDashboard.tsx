import React, { useState, useEffect, useRef } from "react";
import {
  Bookmark,
  Star,
  Download,
  Trash2,
  FolderOpen,
  PlusCircle,
  Search,
  Upload,
  FileJson,
  Layers,
  Edit3,
  Check,
  X,
} from "lucide-react";
import { renderQRCode, renderBwipJs, renderJsBarcode } from "../lib/dynamicEngines";

export type ProjectCategory =
  | "Retail SKU"
  | "QR Campaign"
  | "Warehouse & Logistics"
  | "Payment & Wi-Fi"
  | "Custom";

export interface SavedBarcodeProject {
  id: string;
  name: string;
  category: ProjectCategory;
  data: string;
  type: string;
  foregroundColor: string;
  backgroundColor: string;
  scaleFactor: number;
  displayValue: boolean;
  qrErrorCorrectionLevel: "L" | "M" | "Q" | "H";
  qrFrameStyle: string;
  qrFrameText: string;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

interface ProjectsDashboardProps {
  isDarkMode: boolean;
  projects: SavedBarcodeProject[];
  currentDraft: Omit<SavedBarcodeProject, "id" | "name" | "category" | "isFavorite" | "createdAt" | "updatedAt">;
  onSaveProject: (name: string, category: ProjectCategory, markFavorite: boolean) => void;
  onLoadProject: (project: SavedBarcodeProject) => void;
  onToggleFavorite: (id: string) => void;
  onRenameProject: (id: string, nextName: string, nextCategory: ProjectCategory) => void;
  onDeleteProject: (id: string) => void;
  onSendToBulk: (projectsToQueue: SavedBarcodeProject[]) => void;
  onImportProjects: (imported: SavedBarcodeProject[]) => void;
  showToast: (msg: string) => void;
}

function getBcidForPreview(type: string): string {
  if (type === "DATAMATRIX") return "datamatrix";
  if (type === "AZTEC") return "azteccode";
  if (type === "UPC") return "upca";
  if (type === "UPCE") return "upce";
  if (type === "ITF") return "interleaved2of5";
  if (type === "GS1_128") return "gs1-128";
  if (type === "CODE93") return "code93";
  return type.toLowerCase();
}

const ProjectPreviewCanvas: React.FC<{ project: SavedBarcodeProject }> = ({ project }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [renderFailed, setRenderFailed] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setRenderFailed(false);

    const draw = async () => {
      try {
        if (project.type === "QR") {
          await renderQRCode(canvas, project.data, {
            width: 116,
            margin: 1,
            errorCorrectionLevel: project.qrErrorCorrectionLevel || "M",
            color: {
              dark: project.foregroundColor || "#000000",
              light: project.backgroundColor || "#ffffff",
            },
          });
        } else if (
          [
            "PDF417",
            "DATAMATRIX",
            "AZTEC",
            "CODE93",
            "UPCE",
            "PHARMACODE",
            "CODABAR",
            "GS1_128",
            "ISBN",
            "POSTNET",
          ].includes(project.type)
        ) {
          await renderBwipJs(canvas, {
            bcid: getBcidForPreview(project.type),
            text: project.data,
            scale: 2,
            includetext: project.displayValue,
            textxalign: "center",
            barcolor: (project.foregroundColor || "#000000").replace("#", ""),
            backgroundcolor: (project.backgroundColor || "#ffffff").replace("#", ""),
          });
        } else {
          await renderJsBarcode(canvas, project.data, {
            format: project.type,
            lineColor: project.foregroundColor || "#000000",
            width: 1.4,
            height: 46,
            displayValue: project.displayValue,
            fontSize: 10,
            margin: 5,
            background: project.backgroundColor || "#ffffff",
          });
        }
      } catch {
        try {
          await renderJsBarcode(canvas, project.data, {
            format: "CODE128",
            lineColor: project.foregroundColor || "#000000",
            width: 1.3,
            height: 44,
            displayValue: true,
            fontSize: 10,
            margin: 5,
            background: project.backgroundColor || "#ffffff",
          });
        } catch {
          if (!cancelled) setRenderFailed(true);
        }
      }
    };

    draw();
    return () => {
      cancelled = true;
    };
  }, [
    project.data,
    project.type,
    project.foregroundColor,
    project.backgroundColor,
    project.displayValue,
    project.qrErrorCorrectionLevel,
  ]);

  return (
    <div className="h-[116px] w-full rounded-xl bg-white border border-slate-200/80 p-2.5 flex items-center justify-center overflow-hidden">
      {renderFailed ? (
        <span className="text-[11px] font-semibold text-rose-500">Preview Unavailable</span>
      ) : (
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-[96px] w-auto h-auto object-contain block mx-auto"
          aria-label={`Preview of ${project.name}`}
        />
      )}
    </div>
  );
};

const CATEGORIES: ProjectCategory[] = [
  "Retail SKU",
  "QR Campaign",
  "Warehouse & Logistics",
  "Payment & Wi-Fi",
  "Custom",
];

export const ProjectsDashboard: React.FC<ProjectsDashboardProps> = ({
  isDarkMode,
  projects,
  currentDraft,
  onSaveProject,
  onLoadProject,
  onToggleFavorite,
  onRenameProject,
  onDeleteProject,
  onSendToBulk,
  onImportProjects,
  showToast,
}) => {
  const [newProjectName, setNewProjectName] = useState<string>("");
  const [newProjectCategory, setNewProjectCategory] = useState<ProjectCategory>(() =>
    currentDraft.type === "QR" ? "QR Campaign" : "Retail SKU"
  );
  const [markNewAsFavorite, setMarkNewAsFavorite] = useState<boolean>(true);

  const [activeFilter, setActiveFilter] = useState<"ALL" | "FAVORITES" | ProjectCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"favorites" | "recent" | "alpha">("favorites");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");
  const [editingCategory, setEditingCategory] = useState<ProjectCategory>("Retail SKU");

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName =
      newProjectName.trim() ||
      `${currentDraft.type} — ${currentDraft.data.slice(0, 18)}`;
    onSaveProject(cleanName, newProjectCategory, markNewAsFavorite);
    setNewProjectName("");
  };

  const handleInstantDownload = async (project: SavedBarcodeProject) => {
    try {
      const tempCanvas = document.createElement("canvas");
      const scale = Math.max(2, project.scaleFactor || 2);
      if (project.type === "QR") {
        await renderQRCode(tempCanvas, project.data, {
          width: Math.round(140 * scale),
          margin: 2,
          errorCorrectionLevel: project.qrErrorCorrectionLevel || "H",
          color: {
            dark: project.foregroundColor || "#000000",
            light: project.backgroundColor || "#ffffff",
          },
        });
      } else if (
        [
          "PDF417",
          "DATAMATRIX",
          "AZTEC",
          "CODE93",
          "UPCE",
          "PHARMACODE",
          "CODABAR",
          "GS1_128",
          "ISBN",
          "POSTNET",
        ].includes(project.type)
      ) {
        await renderBwipJs(tempCanvas, {
          bcid: getBcidForPreview(project.type),
          text: project.data,
          scale,
          includetext: project.displayValue,
          textxalign: "center",
          barcolor: (project.foregroundColor || "#000000").replace("#", ""),
          backgroundcolor: (project.backgroundColor || "#ffffff").replace("#", ""),
        });
      } else {
        await renderJsBarcode(tempCanvas, project.data, {
          format: project.type,
          lineColor: project.foregroundColor || "#000000",
          width: 1.2 * scale,
          height: Math.round(45 * scale),
          displayValue: project.displayValue,
          fontSize: Math.round(8 * scale),
          margin: Math.round(6 * scale),
          background: project.backgroundColor || "#ffffff",
        });
      }

      const dataUrl = tempCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      const safeSlug = project.name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 28) || "project";
      a.download = `BarcoderPro_${safeSlug}_${project.type}.png`;
      a.href = dataUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`✅ Downloaded "${project.name}" PNG!`);
    } catch {
      onLoadProject(project);
      showToast("🔄 Loaded project into Studio for custom export.");
    }
  };

  const handleExportVaultJson = () => {
    if (projects.length === 0) {
      showToast("Save at least one project before exporting backup.");
      return;
    }
    const payload = JSON.stringify(
      {
        app: "Barcoder Pro",
        version: "2026.2",
        exportedAt: new Date().toISOString(),
        projects,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BarcoderPro_SavedProjects_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("📦 Exported Saved Projects backup (.json)!");
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = String(ev.target?.result || "");
        const parsed = JSON.parse(raw);
        const list: unknown[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.projects)
            ? parsed.projects
            : [];
        const valid: SavedBarcodeProject[] = list
          .filter(
            (item: any) =>
              item &&
              typeof item.data === "string" &&
              item.data.trim().length > 0 &&
              typeof item.type === "string"
          )
          .map((item: any) => ({
            id:
              typeof item.id === "string"
                ? item.id
                : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : item.data.slice(0, 24),
            category: CATEGORIES.includes(item.category) ? item.category : "Custom",
            data: item.data.trim(),
            type: item.type,
            foregroundColor:
              typeof item.foregroundColor === "string" ? item.foregroundColor : "#000000",
            backgroundColor:
              typeof item.backgroundColor === "string" ? item.backgroundColor : "#ffffff",
            scaleFactor: typeof item.scaleFactor === "number" ? item.scaleFactor : 2,
            displayValue: typeof item.displayValue === "boolean" ? item.displayValue : true,
            qrErrorCorrectionLevel: ["L", "M", "Q", "H"].includes(item.qrErrorCorrectionLevel)
              ? item.qrErrorCorrectionLevel
              : "H",
            qrFrameStyle: typeof item.qrFrameStyle === "string" ? item.qrFrameStyle : "none",
            qrFrameText: typeof item.qrFrameText === "string" ? item.qrFrameText : "SCAN ME",
            isFavorite: Boolean(item.isFavorite),
            createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
            updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : Date.now(),
          }));

        if (valid.length === 0) {
          showToast("⚠️ No valid barcode projects found in JSON file.");
          return;
        }
        onImportProjects(valid);
      } catch {
        showToast("❌ Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  const filteredProjects = projects
    .filter((p) => {
      if (activeFilter === "FAVORITES" && !p.isFavorite) return false;
      if (activeFilter !== "ALL" && activeFilter !== "FAVORITES" && p.category !== activeFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.data.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "alpha") return a.name.localeCompare(b.name);
      if (sortBy === "recent") return b.updatedAt - a.updatedAt;
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });

  const favoritesCount = projects.filter((p) => p.isFavorite).length;

  return (
    <div className="w-full max-w-full min-w-0 space-y-6 animate-fade">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Workspace Vault • 100% Local Browser Storage</span>
          </div>
          <h2
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              isDarkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Saved Projects &amp; Favorites
          </h2>
          <p
            className={`text-xs sm:text-sm mt-1.5 max-w-2xl ${
              isDarkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Save complete barcode and QR configurations—including custom brand colors, scale density, error correction, and SKU labels—for 1-click re-printing anytime.
          </p>
        </div>

        {/* Backup / Export / Bulk Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleImportFile(e.target.files[0]);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
            title="Restore Saved Projects from a JSON backup file"
          >
            <Upload className="w-3.5 h-3.5 text-blue-500" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={handleExportVaultJson}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
            title="Download all saved barcode projects as a portable JSON backup"
          >
            <FileJson className="w-3.5 h-3.5 text-emerald-500" />
            <span>Backup JSON</span>
          </button>

          {projects.length > 0 && (
            <button
              type="button"
              onClick={() => onSendToBulk(filteredProjects.length > 0 ? filteredProjects : projects)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              title="Send displayed projects into the Bulk Batch Creator"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Send to Bulk ({filteredProjects.length || projects.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Save Active Studio Configuration Card */}
      <form
        onSubmit={handleCreate}
        className={`p-4 sm:p-5 rounded-2xl border transition-colors min-w-0 max-w-full ${
          isDarkMode
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200 shadow-xs"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <PlusCircle className="w-4 h-4 text-blue-500 shrink-0" />
            <span
              className={`text-xs font-extrabold uppercase tracking-wider truncate ${
                isDarkMode ? "text-slate-200" : "text-slate-800"
              }`}
            >
              Save Current Active Configuration
            </span>
          </div>
          <span
            className={`text-[11px] font-mono truncate max-w-full px-2.5 py-0.5 rounded-md border ${
              isDarkMode
                ? "bg-slate-950 border-slate-800 text-blue-400"
                : "bg-slate-50 border-slate-200 text-blue-700"
            }`}
          >
            {currentDraft.type} • {currentDraft.data.slice(0, 28)}
            {currentDraft.data.length > 28 ? "…" : ""}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 min-w-0">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder={`Project label (e.g. ${
                currentDraft.type === "QR" ? "Counter UPI Payment QR" : "Warehouse Master SKU"
              })`}
              className={`w-full min-w-0 px-3.5 py-2.5 rounded-xl border text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 ${
                isDarkMode
                  ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
              }`}
            />
          </div>

          <div className="sm:col-span-3 min-w-0">
            <select
              value={newProjectCategory}
              onChange={(e) => setNewProjectCategory(e.target.value as ProjectCategory)}
              aria-label="Project Category"
              className={`w-full min-w-0 px-3 py-2.5 rounded-xl border text-xs font-semibold outline-none cursor-pointer ${
                isDarkMode
                  ? "bg-slate-950 border-slate-800 text-slate-200"
                  : "bg-slate-50 border-slate-300 text-slate-800"
              }`}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center">
            <button
              type="button"
              onClick={() => setMarkNewAsFavorite(!markNewAsFavorite)}
              className={`w-full min-h-[38px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                markNewAsFavorite
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                  : isDarkMode
                    ? "bg-slate-950 border-slate-800 text-slate-400"
                    : "bg-slate-50 border-slate-300 text-slate-600"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${markNewAsFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
              <span>Favorite</span>
            </button>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full min-h-[38px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors shadow-sm"
            >
              Save Project
            </button>
          </div>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeFilter === "ALL"
                ? "bg-blue-600 text-white"
                : isDarkMode
                  ? "bg-slate-900 text-slate-300 hover:bg-slate-800"
                  : "bg-slate-200/80 text-slate-700 hover:bg-slate-300"
            }`}
          >
            All ({projects.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("FAVORITES")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
              activeFilter === "FAVORITES"
                ? "bg-amber-500 text-slate-950"
                : isDarkMode
                  ? "bg-slate-900 text-amber-400 hover:bg-slate-800"
                  : "bg-amber-100/80 text-amber-800 hover:bg-amber-200"
            }`}
          >
            <Star className="w-3 h-3 fill-current" />
            <span>Favorites ({favoritesCount})</span>
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeFilter === cat
                  ? "bg-blue-600 text-white"
                  : isDarkMode
                    ? "bg-slate-900/70 text-slate-400 hover:text-white hover:bg-slate-800"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
          <div className="relative flex-1 sm:w-56 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, SKU, or format..."
              className={`w-full min-w-0 pl-8 pr-3 py-2 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-blue-500 ${
                isDarkMode
                  ? "bg-slate-900 border-slate-800 text-white placeholder-slate-500"
                  : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
              }`}
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "favorites" | "recent" | "alpha")}
            aria-label="Sort Projects"
            className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none cursor-pointer shrink-0 ${
              isDarkMode
                ? "bg-slate-900 border-slate-800 text-slate-300"
                : "bg-white border-slate-300 text-slate-700"
            }`}
          >
            <option value="favorites">Sort: Favorites First</option>
            <option value="recent">Sort: Recently Saved</option>
            <option value="alpha">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div
          className={`p-10 rounded-2xl border border-dashed text-center space-y-2 ${
            isDarkMode ? "border-slate-800 bg-slate-900/30 text-slate-400" : "border-slate-300 bg-slate-50 text-slate-600"
          }`}
        >
          <FolderOpen className="w-8 h-8 mx-auto text-blue-500 opacity-80" />
          <p className="text-sm font-bold">
            {projects.length === 0
              ? "No saved barcode projects yet"
              : "No projects match your current filter"}
          </p>
          <p className="text-xs max-w-md mx-auto opacity-80">
            {projects.length === 0
              ? "Use the quick form above—or click 'Save Project' inside the Single Generator—to build your reusable SKU & QR library."
              : "Try clearing the search box or switching back to All Projects."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full max-w-full min-w-0">
          {filteredProjects.map((project) => {
            const isEditing = editingId === project.id;
            return (
              <div
                key={project.id}
                className={`h-full min-w-0 max-w-full overflow-hidden rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  project.isFavorite
                    ? isDarkMode
                      ? "bg-slate-900/80 border-amber-500/40"
                      : "bg-white border-amber-400/70 shadow-sm"
                    : isDarkMode
                      ? "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                      : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
                }`}
              >
                {/* Top Card Header */}
                <div className="space-y-3 min-w-0">
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    {isEditing ? (
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className={`w-full min-w-0 px-2.5 py-1 rounded-lg border text-xs font-bold outline-none ${
                            isDarkMode
                              ? "bg-slate-950 border-slate-700 text-white"
                              : "bg-slate-50 border-slate-300 text-slate-900"
                          }`}
                        />
                        <div className="flex items-center gap-1">
                          <select
                            value={editingCategory}
                            onChange={(e) => setEditingCategory(e.target.value as ProjectCategory)}
                            className={`flex-1 min-w-0 px-2 py-1 rounded-lg border text-[10px] font-semibold ${
                              isDarkMode
                                ? "bg-slate-950 border-slate-700 text-slate-300"
                                : "bg-slate-50 border-slate-300 text-slate-700"
                            }`}
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              onRenameProject(
                                project.id,
                                editingName.trim() || project.name,
                                editingCategory
                              );
                              setEditingId(null);
                            }}
                            className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                            title="Save changes"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg bg-slate-700 text-slate-200 cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <h3
                          className={`text-sm font-bold truncate ${
                            isDarkMode ? "text-white" : "text-slate-900"
                          }`}
                          title={project.name}
                        >
                          {project.name}
                        </h3>
                        <p className="text-[10px] font-semibold text-blue-500 truncate mt-0.5">
                          {project.category} • {project.type}
                        </p>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(project.id)}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            project.isFavorite
                              ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                              : isDarkMode
                                ? "bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400"
                                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-500"
                          }`}
                          title={project.isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
                          aria-label="Toggle favorite"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              project.isFavorite ? "fill-amber-400 text-amber-400" : ""
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(project.id);
                            setEditingName(project.name);
                            setEditingCategory(project.category);
                          }}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            isDarkMode
                              ? "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                              : "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900"
                          }`}
                          title="Rename or change category"
                          aria-label="Edit project"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Live Canvas Thumbnail */}
                  <ProjectPreviewCanvas project={project} />

                  {/* Payload & Config Summary */}
                  <div className="flex items-center justify-between gap-2 text-[11px] min-w-0">
                    <span
                      className={`font-mono truncate min-w-0 ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}
                      title={project.data}
                    >
                      {project.data}
                    </span>
                    <span
                      className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded ${
                        isDarkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {project.scaleFactor}x
                    </span>
                  </div>
                </div>

                {/* Accessible Action Footer Pinned to Bottom */}
                <div className="mt-auto pt-3 flex items-center gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => onLoadProject(project)}
                    className="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Open Studio</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleInstantDownload(project)}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0"
                    title="Download PNG immediately"
                    aria-label={`Download ${project.name} PNG`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteProject(project.id)}
                    className={`min-h-[38px] w-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                      isDarkMode
                        ? "bg-slate-950 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40"
                        : "bg-slate-50 border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300"
                    }`}
                    title="Delete saved project"
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
