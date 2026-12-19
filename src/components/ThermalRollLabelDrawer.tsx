import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Printer,
  RotateCcw,
} from "lucide-react";
import {
  buildThermalRollCommandSnippet,
  DEFAULT_THERMAL_ROLL_CONFIG,
  downloadThermalSinglePng,
  exportThermalRollPdf,
  getEffectiveLabelSize,
  mmToUnit,
  renderThermalRollPreviewCanvas,
  THERMAL_PRINTER_PROFILES,
  THERMAL_ROLL_PRESETS,
  unitToMm,
  type ThermalRollConfig,
  type ThermalRollPresetId,
  type ThermalUnit,
} from "../lib/thermalRollLabel";
import {
  BARCODER_BRAND_KIT_EVENT,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";

const THERMAL_ROLL_STORAGE_KEY = "barcoderpro_thermal_roll_v1";

function loadThermalRollConfig(): ThermalRollConfig {
  if (typeof window === "undefined") return DEFAULT_THERMAL_ROLL_CONFIG;
  try {
    const raw = localStorage.getItem(THERMAL_ROLL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThermalRollConfig>;
      return { ...DEFAULT_THERMAL_ROLL_CONFIG, ...parsed };
    }
    const kit = loadShopBrandKit();
    if (kit.enabled) {
      const preset = THERMAL_ROLL_PRESETS.find((p) => p.id === kit.preferredThermalPreset);
      if (preset) {
        return {
          ...DEFAULT_THERMAL_ROLL_CONFIG,
          presetId: preset.id,
          widthMm: preset.widthMm,
          heightMm: preset.heightMm,
          gapXMm: preset.defaultGapXMm,
          gapYMm: preset.defaultGapYMm,
        };
      }
    }
    return DEFAULT_THERMAL_ROLL_CONFIG;
  } catch {
    return DEFAULT_THERMAL_ROLL_CONFIG;
  }
}

interface ThermalRollLabelDrawerProps {
  isDarkMode: boolean;
  barcodeCanvas: HTMLCanvasElement | null;
  codeValue: string;
  currentType: string;
  foregroundColor: string;
  backgroundColor: string;
  customLabelTag: string;
  showToast: (msg: string) => void;
  embeddedInTab?: boolean;
}

export const ThermalRollLabelDrawer: React.FC<ThermalRollLabelDrawerProps> = ({
  isDarkMode,
  barcodeCanvas,
  codeValue,
  currentType,
  foregroundColor,
  backgroundColor,
  customLabelTag,
  showToast,
  embeddedInTab = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [config, setConfig] = useState<ThermalRollConfig>(() => loadThermalRollConfig());
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const expanded = embeddedInTab ? true : isExpanded;

  useEffect(() => {
    try {
      localStorage.setItem(THERMAL_ROLL_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [config]);

  useEffect(() => {
    const onKitUpdate = (e: Event) => {
      const kit = (e as CustomEvent<ShopBrandKit>).detail;
      if (!kit || !kit.enabled) return;
      const preset = THERMAL_ROLL_PRESETS.find((p) => p.id === kit.preferredThermalPreset);
      if (!preset) return;
      setConfig((prev) => ({
        ...prev,
        presetId: preset.id,
        widthMm: preset.widthMm,
        heightMm: preset.heightMm,
        gapXMm: preset.defaultGapXMm,
        gapYMm: preset.defaultGapYMm,
      }));
    };
    window.addEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
    return () => window.removeEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
  }, []);

  useEffect(() => {
    if (embeddedInTab) return;
    const checkDeepLink = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("drawer") !== "thermal-roll") return;
        setIsExpanded(true);
        window.setTimeout(() => {
          containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      } catch {
        // Ignore malformed URL query
      }
    };
    checkDeepLink();
    window.addEventListener("popstate", checkDeepLink);
    return () => window.removeEventListener("popstate", checkDeepLink);
  }, [embeddedInTab]);

  // Pre-fill title once from customLabelTag when blank
  const effectiveConfig = useMemo<ThermalRollConfig>(() => {
    if (config.productTitle.trim() || !customLabelTag.trim()) return config;
    return { ...config, productTitle: customLabelTag.trim().slice(0, 42) };
  }, [config, customLabelTag]);

  const metrics = useMemo(() => getEffectiveLabelSize(effectiveConfig), [effectiveConfig]);

  const activePrinter = useMemo(
    () =>
      THERMAL_PRINTER_PROFILES.find((p) => p.id === config.printerProfile) ||
      THERMAL_PRINTER_PROFILES[0],
    [config.printerProfile]
  );

  const cmdSnippet = useMemo(
    () =>
      buildThermalRollCommandSnippet(effectiveConfig, codeValue, currentType === "QR"),
    [effectiveConfig, codeValue, currentType]
  );

  useEffect(() => {
    if (!expanded || !previewCanvasRef.current) return;
    const timer = window.setTimeout(() => {
      if (!previewCanvasRef.current) return;
      renderThermalRollPreviewCanvas(
        previewCanvasRef.current,
        effectiveConfig,
        barcodeCanvas,
        codeValue,
        foregroundColor,
        backgroundColor
      );
    }, 60);
    return () => window.clearTimeout(timer);
  }, [expanded, effectiveConfig, barcodeCanvas, codeValue, foregroundColor, backgroundColor]);

  const handleSelectPreset = (presetId: ThermalRollPresetId) => {
    if (presetId === "custom") {
      setConfig((prev) => ({ ...prev, presetId: "custom" }));
      return;
    }
    const found = THERMAL_ROLL_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setConfig((prev) => ({
      ...prev,
      presetId: found.id,
      widthMm: found.widthMm,
      heightMm: found.heightMm,
      gapXMm: found.defaultGapXMm,
      gapYMm: found.defaultGapYMm,
    }));
  };

  const handleUnitToggle = (nextUnit: ThermalUnit) => {
    setConfig((prev) => ({ ...prev, unit: nextUnit }));
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const { pages } = await exportThermalRollPdf(
        effectiveConfig,
        barcodeCanvas,
        codeValue,
        foregroundColor,
        backgroundColor
      );
      showToast(
        `Exported exact-size thermal roll PDF (${pages} ${pages === 1 ? "row" : "rows"}, ${Math.round(metrics.rowW)}×${Math.round(metrics.rowH)} mm)`
      );
    } catch {
      showToast("Could not generate thermal roll PDF. Please try again.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadPng = () => {
    try {
      downloadThermalSinglePng(
        effectiveConfig,
        barcodeCanvas,
        codeValue,
        foregroundColor,
        backgroundColor
      );
      showToast("Downloaded 300 DPI single thermal label PNG.");
    } catch {
      showToast("Could not download label PNG.");
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cmdSnippet.code);
      setCopiedCmd(true);
      showToast(`Copied ${cmdSnippet.language} command for ${activePrinter.name}.`);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      showToast("Clipboard unavailable. Select and copy manually.");
    }
  };

  const inputClass = `w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-400" : "text-slate-600"
  }`;

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border overflow-hidden transition-colors ${
        embeddedInTab
          ? isDarkMode
            ? "bg-slate-950/60 border-slate-800"
            : "bg-slate-50/70 border-slate-200"
          : isDarkMode
            ? "bg-slate-900/70 border-slate-800"
            : "bg-slate-50 border-slate-200"
      }`}
    >
      {!embeddedInTab && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className={`text-xs font-extrabold uppercase tracking-wider truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Thermal Roll PDF &amp; Custom Size
              </div>
              <div className={`text-[10px] truncate ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                50×25, 40×30, 75×50, 100×50, Custom mm/in • 1–4 across • ZPL/TSPL
              </div>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp className={`w-4 h-4 shrink-0 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`} />
          ) : (
            <ChevronDown className={`w-4 h-4 shrink-0 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`} />
          )}
        </button>
      )}

      {expanded && (
        <div
          className={`p-3.5 sm:p-4 space-y-4 min-w-0 ${
            !embeddedInTab
              ? isDarkMode
                ? "border-t border-slate-800"
                : "border-t border-slate-200"
              : ""
          }`}
        >
          {/* Compact Top Summary & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-teal-600 text-white text-[10px] font-black uppercase tracking-wider shrink-0">
                {Math.round(metrics.labelW)}×{Math.round(metrics.labelH)} mm
              </span>
              <span className={`text-[11px] font-bold truncate ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                Roll: {Math.round(metrics.rowW)}×{Math.round(metrics.rowH)} mm ({config.columnsAcross} across • {metrics.totalRows} {metrics.totalRows === 1 ? "row" : "rows"})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfig(DEFAULT_THERMAL_ROLL_CONFIG);
                showToast("Thermal roll settings reset to 50×25 mm.");
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Preset Size Pills */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className={labelClass}>Roll Label Preset</span>
              <div className={`inline-flex rounded-lg border p-0.5 ${isDarkMode ? "bg-slate-900 border-slate-700" : "bg-white border-slate-300"}`}>
                {(["mm", "in"] as ThermalUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => handleUnitToggle(u)}
                    className={`min-h-[28px] px-2.5 rounded-md text-[10px] font-black uppercase cursor-pointer transition-colors ${
                      config.unit === u
                        ? "bg-teal-600 text-white"
                        : isDarkMode
                          ? "text-slate-400 hover:text-white"
                          : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {THERMAL_ROLL_PRESETS.map((preset) => {
                const active = config.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      active
                        ? "bg-teal-600 border-teal-600 text-white"
                        : isDarkMode
                          ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                          : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <div className="text-[11px] font-extrabold leading-tight">{preset.label}</div>
                    <div className={`text-[9px] truncate ${active ? "text-teal-100" : isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      {preset.sublabel}
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSelectPreset("custom")}
                className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-left cursor-pointer transition-colors ${
                  config.presetId === "custom"
                    ? "bg-teal-600 border-teal-600 text-white"
                    : isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                      : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                }`}
              >
                <div className="text-[11px] font-extrabold leading-tight">Custom Size</div>
                <div className={`text-[9px] truncate ${config.presetId === "custom" ? "text-teal-100" : isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Exact {config.unit.toUpperCase()}
                </div>
              </button>
            </div>
          </div>

          {/* Custom Dimensions + Roll Grid Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label htmlFor="trWidth" className={labelClass}>Width ({config.unit})</label>
              <input
                id="trWidth"
                type="number"
                step={config.unit === "in" ? "0.05" : "1"}
                min={config.unit === "in" ? "0.6" : "15"}
                max={config.unit === "in" ? "8.5" : "220"}
                value={mmToUnit(config.widthMm, config.unit)}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    presetId: "custom",
                    widthMm: unitToMm(parseFloat(e.target.value), prev.unit),
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="trHeight" className={labelClass}>Height ({config.unit})</label>
              <input
                id="trHeight"
                type="number"
                step={config.unit === "in" ? "0.05" : "1"}
                min={config.unit === "in" ? "0.5" : "12"}
                max={config.unit === "in" ? "11.5" : "300"}
                value={mmToUnit(config.heightMm, config.unit)}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    presetId: "custom",
                    heightMm: unitToMm(parseFloat(e.target.value), prev.unit),
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="trCols" className={labelClass}>Across / Row</label>
              <select
                id="trCols"
                value={config.columnsAcross}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    columnsAcross: Math.max(1, Math.min(4, Number(e.target.value))),
                  }))
                }
                className={inputClass}
              >
                <option value={1}>1 Up (Single)</option>
                <option value={2}>2 Up (Dual Roll)</option>
                <option value={3}>3 Up (Triple)</option>
                <option value={4}>4 Up (Quad)</option>
              </select>
            </div>

            <div>
              <label htmlFor="trCopies" className={labelClass}>Total Copies</label>
              <input
                id="trCopies"
                type="number"
                min={1}
                max={200}
                value={config.copies}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    copies: Math.max(1, Math.min(200, Math.floor(Number(e.target.value) || 1))),
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label htmlFor="trGapX" className={labelClass}>Col Gap (mm)</label>
              <input
                id="trGapX"
                type="number"
                step="0.5"
                min={0}
                max={15}
                value={config.gapXMm}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    gapXMm: Math.max(0, Math.min(15, parseFloat(e.target.value) || 0)),
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="trGapY" className={labelClass}>Row Gap (mm)</label>
              <input
                id="trGapY"
                type="number"
                step="0.5"
                min={0}
                max={15}
                value={config.gapYMm}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    gapYMm: Math.max(0, Math.min(15, parseFloat(e.target.value) || 0)),
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="trMargin" className={labelClass}>Margin (mm)</label>
              <input
                id="trMargin"
                type="number"
                step="0.5"
                min={0}
                max={10}
                value={config.marginMm}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    marginMm: Math.max(0, Math.min(10, parseFloat(e.target.value) || 0)),
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="trPrinter" className={labelClass}>Printer Brand</label>
              <select
                id="trPrinter"
                value={config.printerProfile}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    printerProfile: e.target.value as ThermalRollConfig["printerProfile"],
                  }))
                }
                className={inputClass}
              >
                {THERMAL_PRINTER_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Label Title / Price Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="trTitle" className={labelClass}>Top Title / Product Name</label>
              <input
                id="trTitle"
                type="text"
                maxLength={42}
                value={config.productTitle}
                onChange={(e) => setConfig((prev) => ({ ...prev, productTitle: e.target.value }))}
                placeholder={customLabelTag.trim() || "Optional header text"}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="trPrice" className={labelClass}>Bottom MRP / Price Line</label>
              <input
                id="trPrice"
                type="text"
                maxLength={28}
                value={config.priceText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    showPrice: e.target.value.length > 0 ? true : prev.showPrice,
                    priceText: e.target.value,
                  }))
                }
                placeholder="e.g. MRP Rs. 199 (Incl. Tax)"
                className={inputClass}
              />
            </div>
          </div>

          {/* Quick Options */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "showTitle" as const, label: "Show Title" },
              { key: "showPrice" as const, label: "Show Price" },
              { key: "rotate90" as const, label: "Rotate 90°" },
              { key: "showCutGuides" as const, label: "Cut Guides" },
            ].map((opt) => {
              const checked = config[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                  className={`min-h-[36px] px-3 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    checked
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isDarkMode
                        ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {checked ? "✓ " : ""}
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Live True-Scale Strip Preview */}
          <div
            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className={`w-full flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <span>Live Roll Strip Preview</span>
              <span>{activePrinter.dpi} DPI • {activePrinter.language}</span>
            </div>
            <canvas
              ref={previewCanvasRef}
              aria-label="Thermal Roll Label Live Preview"
              className="max-w-full h-auto rounded-lg"
            />
            <p className={`text-[10px] text-center leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              {activePrinter.tip}
            </p>
          </div>

          {/* Export Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>{isExportingPdf ? "Exporting..." : "Roll PDF"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
                  : "bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>300 DPI PNG</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCommand}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-slate-900 border-slate-700 text-teal-300 hover:bg-slate-800"
                  : "bg-white border-slate-300 text-teal-700 hover:bg-teal-50"
              }`}
            >
              {copiedCmd ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" />
              )}
              <span>Copy {cmdSnippet.language}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
