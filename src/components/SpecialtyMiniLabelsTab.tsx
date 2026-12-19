import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  FileText,
  Gem,
  Pill,
  Printer,
  RotateCcw,
  Share2,
  Shirt,
} from "lucide-react";
import {
  decodeMiniTagQueryParams,
  DEFAULT_SPECIALTY_MINI_CONFIG,
  downloadMiniTagPng,
  encodeMiniTagQueryParams,
  exportMiniTagA4Pdf,
  exportMiniTagThermalPdf,
  getMiniPresetMeta,
  renderMiniTagPreviewCanvas,
  SPECIALTY_MINI_PRESETS,
  type SpecialtyMiniConfig,
  type SpecialtyMiniTemplateId,
} from "../lib/specialtyMiniLabels";
import { getBaseUrl } from "../lib/urlHelper";
import {
  BARCODER_BRAND_KIT_EVENT,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";

const MINI_TAG_DRAFT_KEY = "barcoderpro_mini_tag_draft_v1";

function loadMiniTagDraft(): SpecialtyMiniConfig {
  if (typeof window === "undefined") return DEFAULT_SPECIALTY_MINI_CONFIG;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = decodeMiniTagQueryParams(params);
    if (fromQuery) {
      return { ...DEFAULT_SPECIALTY_MINI_CONFIG, ...fromQuery };
    }
    const raw = localStorage.getItem(MINI_TAG_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpecialtyMiniConfig>;
      return { ...DEFAULT_SPECIALTY_MINI_CONFIG, ...parsed };
    }
    const kit = loadShopBrandKit();
    if (kit.enabled) {
      const meta = getMiniPresetMeta(kit.preferredMiniPreset);
      return {
        ...DEFAULT_SPECIALTY_MINI_CONFIG,
        templateId: kit.preferredMiniPreset,
        storeName: kit.shopName || meta.defaultStore,
        itemTitle: meta.defaultTitle,
        priceText: meta.defaultPrice,
        fieldA: meta.defaultFieldA,
        fieldB: meta.defaultFieldB,
        fieldC: meta.defaultFieldC,
      };
    }
    return DEFAULT_SPECIALTY_MINI_CONFIG;
  } catch {
    return DEFAULT_SPECIALTY_MINI_CONFIG;
  }
}

interface SpecialtyMiniLabelsTabProps {
  isDarkMode: boolean;
  barcodeCanvas: HTMLCanvasElement | null;
  codeValue: string;
  currentType: string;
  showToast: (msg: string) => void;
}

export const SpecialtyMiniLabelsTab: React.FC<SpecialtyMiniLabelsTabProps> = ({
  isDarkMode,
  barcodeCanvas,
  codeValue,
  currentType,
  showToast,
}) => {
  const [config, setConfig] = useState<SpecialtyMiniConfig>(() => loadMiniTagDraft());
  const [isExportingA4, setIsExportingA4] = useState<boolean>(false);
  const [isExportingThermal, setIsExportingThermal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const meta = getMiniPresetMeta(config.templateId);

  useEffect(() => {
    try {
      localStorage.setItem(MINI_TAG_DRAFT_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [config]);

  useEffect(() => {
    const onKitUpdate = (e: Event) => {
      const kit = (e as CustomEvent<ShopBrandKit>).detail;
      if (!kit || !kit.enabled) return;
      setConfig((prev) => ({
        ...prev,
        templateId: kit.preferredMiniPreset,
        ...(kit.shopName ? { storeName: kit.shopName } : {}),
      }));
    };
    window.addEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
    return () => window.removeEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
  }, []);

  useEffect(() => {
    if (!previewCanvasRef.current) return;
    const timer = window.setTimeout(() => {
      if (!previewCanvasRef.current) return;
      renderMiniTagPreviewCanvas(previewCanvasRef.current, config, barcodeCanvas, codeValue);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [config, barcodeCanvas, codeValue]);

  const switchTemplate = (id: SpecialtyMiniTemplateId) => {
    const nextMeta = getMiniPresetMeta(id);
    setConfig((prev) => ({
      ...prev,
      templateId: id,
      storeName: nextMeta.defaultStore,
      itemTitle: nextMeta.defaultTitle,
      priceText: nextMeta.defaultPrice,
      fieldA: nextMeta.defaultFieldA,
      fieldB: nextMeta.defaultFieldB,
      fieldC: nextMeta.defaultFieldC,
    }));
  };

  const handleExportA4 = async () => {
    setIsExportingA4(true);
    try {
      const { pages } = await exportMiniTagA4Pdf(config, barcodeCanvas, codeValue);
      showToast(`Exported ${meta.label} A4 sheet PDF (${pages} page${pages > 1 ? "s" : ""}).`);
    } catch {
      showToast("Failed to export A4 mini tag PDF.");
    } finally {
      setIsExportingA4(false);
    }
  };

  const handleExportThermal = async () => {
    setIsExportingThermal(true);
    try {
      const { pages } = await exportMiniTagThermalPdf(config, barcodeCanvas, codeValue);
      showToast(
        `Exported ${meta.widthMm}×${meta.heightMm}mm thermal roll PDF (${pages} labels).`
      );
    } catch {
      showToast("Failed to export thermal mini tag PDF.");
    } finally {
      setIsExportingThermal(false);
    }
  };

  const handleDownloadPng = () => {
    try {
      downloadMiniTagPng(config, barcodeCanvas, codeValue);
      showToast(`Downloaded 300 DPI ${meta.label} PNG.`);
    } catch {
      showToast("Failed to export mini tag PNG.");
    }
  };

  const handleCopyShareLink = async () => {
    const params = new URLSearchParams();
    params.set("drawer", "mini-tags");
    params.set("type", currentType);
    params.set("data", codeValue.trim() || "SKU-001");
    for (const [k, v] of Object.entries(encodeMiniTagQueryParams(config))) {
      if (v) params.set(k, v);
    }
    const url = `${getBaseUrl()}/?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast("Copied shareable Mini Tag team preset link!");
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      showToast("Clipboard unavailable. Copy URL manually.");
    }
  };

  const inputClass = `w-full min-w-0 min-h-[40px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-400" : "text-slate-600"
  }`;

  const iconMap: Record<SpecialtyMiniTemplateId, React.FC<{ className?: string }>> = {
    jewelry_tag: Gem,
    apparel_hangtag: Shirt,
    pharmacy_vial: Pill,
  };

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-4 min-w-0 ${
        isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
      }`}
    >
      {/* Template Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {SPECIALTY_MINI_PRESETS.map((preset) => {
          const Icon = iconMap[preset.id];
          const active = config.templateId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => switchTemplate(preset.id)}
              className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                active
                  ? "bg-rose-600 border-rose-600 text-white"
                  : isDarkMode
                    ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                    : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">{preset.label}</div>
                <div className={`text-[10px] truncate ${active ? "text-rose-100" : isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {preset.widthMm}×{preset.heightMm} mm
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Preset Spec & Reset + Share Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-[11px] font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
          {meta.tagline}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-slate-900 border-slate-700 text-blue-300 hover:bg-slate-800"
                : "bg-white border-slate-300 text-blue-700 hover:bg-blue-50"
            }`}
          >
            {copiedLink ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
            <span>Share Preset Link</span>
          </button>

          <button
            type="button"
            onClick={() => switchTemplate(config.templateId)}
            className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>Sample</span>
          </button>
        </div>
      </div>

      {/* Dynamic Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="miniStore" className={labelClass}>Store / Brand Name</label>
          <input
            id="miniStore"
            type="text"
            maxLength={32}
            value={config.storeName}
            onChange={(e) => setConfig((prev) => ({ ...prev, storeName: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="miniTitle" className={labelClass}>Item / Style Name</label>
          <input
            id="miniTitle"
            type="text"
            maxLength={42}
            value={config.itemTitle}
            onChange={(e) => setConfig((prev) => ({ ...prev, itemTitle: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="miniPrice" className={labelClass}>Price / MRP</label>
          <input
            id="miniPrice"
            type="text"
            maxLength={24}
            value={config.priceText}
            onChange={(e) => setConfig((prev) => ({ ...prev, priceText: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="miniFieldA" className={labelClass}>{meta.fieldALabel}</label>
          <input
            id="miniFieldA"
            type="text"
            maxLength={24}
            value={config.fieldA}
            onChange={(e) => setConfig((prev) => ({ ...prev, fieldA: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="miniFieldB" className={labelClass}>{meta.fieldBLabel}</label>
          <input
            id="miniFieldB"
            type="text"
            maxLength={24}
            value={config.fieldB}
            onChange={(e) => setConfig((prev) => ({ ...prev, fieldB: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="miniFieldC" className={labelClass}>{meta.fieldCLabel}</label>
          <input
            id="miniFieldC"
            type="text"
            maxLength={28}
            value={config.fieldC}
            onChange={(e) => setConfig((prev) => ({ ...prev, fieldC: e.target.value }))}
            className={inputClass}
          />
        </div>
      </div>

      {/* Options + Copies */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfig((prev) => ({ ...prev, showHoleOrFold: !prev.showHoleOrFold }))}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              config.showHoleOrFold
                ? "bg-blue-600 border-blue-600 text-white"
                : isDarkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300"
                  : "bg-white border-slate-300 text-slate-700"
            }`}
          >
            {config.showHoleOrFold ? "✓ " : ""}
            {config.templateId === "jewelry_tag" ? "Fold Line" : config.templateId === "apparel_hangtag" ? "Punch Hole" : "Rx Header"}
          </button>

          <button
            type="button"
            onClick={() => setConfig((prev) => ({ ...prev, showCutGuides: !prev.showCutGuides }))}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              config.showCutGuides
                ? "bg-blue-600 border-blue-600 text-white"
                : isDarkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300"
                  : "bg-white border-slate-300 text-slate-700"
            }`}
          >
            {config.showCutGuides ? "✓ " : ""}Cut Border
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="miniCopies" className={`text-[10px] font-bold uppercase ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Copies:
          </label>
          <input
            id="miniCopies"
            type="number"
            min={1}
            max={120}
            value={config.copies}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                copies: Math.max(1, Math.min(120, Math.floor(Number(e.target.value) || 1))),
              }))
            }
            className={`w-20 min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-mono font-bold text-center ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
            }`}
          />
        </div>
      </div>

      {/* Live Preview */}
      <div
        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className={`w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
          <span>{meta.label} Live Preview</span>
          <span>{meta.widthMm}×{meta.heightMm} mm • A4 {meta.a4Cols * meta.a4Rows}-Up</span>
        </div>
        <canvas
          ref={previewCanvasRef}
          aria-label="Specialty mini label live preview"
          className="max-w-full h-auto rounded-lg"
        />
      </div>

      {/* Export Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleExportA4}
          disabled={isExportingA4}
          className="min-h-[44px] px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>{isExportingA4 ? "Building..." : `A4 Sheet (${meta.a4Cols * meta.a4Rows}-Up)`}</span>
        </button>

        <button
          type="button"
          onClick={handleExportThermal}
          disabled={isExportingThermal}
          className="min-h-[44px] px-3 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>{isExportingThermal ? "Building..." : `Thermal (${meta.widthMm}×${meta.heightMm})`}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            isDarkMode
              ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
              : "bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>300 DPI PNG</span>
        </button>
      </div>
    </div>
  );
};
