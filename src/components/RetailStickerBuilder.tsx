import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileCode2,
  FileText,
  Printer,
  RotateCcw,
  Tag,
} from "lucide-react";
import {
  buildRetailStickerSvg,
  buildRetailStickerThermalTspl,
  buildRetailStickerThermalZpl,
  DEFAULT_RETAIL_STICKER_CONFIG,
  drawRetailStickerOnCanvas,
  exportSingleRetailStickerPdf,
  RETAIL_CURRENCY_OPTIONS,
  RETAIL_STICKER_TEMPLATES,
  type RetailStickerConfig,
  type RetailStickerCurrency,
} from "../lib/retailSticker";

interface RetailStickerBuilderProps {
  isDarkMode: boolean;
  config: RetailStickerConfig;
  onChange: (next: RetailStickerConfig) => void;
  barcodeCanvas: HTMLCanvasElement | null;
  getBarcodeSvgMarkup: () => Promise<string>;
  currentType: string;
  codeValue: string;
  displayValue: boolean;
  foregroundColor: string;
  backgroundColor: string;
  onOpenA4Preview: () => void;
  showToast: (msg: string) => void;
  embeddedInTab?: boolean;
}

export const RetailStickerBuilder: React.FC<RetailStickerBuilderProps> = ({
  isDarkMode,
  config,
  onChange,
  barcodeCanvas,
  getBarcodeSvgMarkup,
  currentType,
  codeValue,
  displayValue,
  foregroundColor,
  backgroundColor,
  onOpenA4Preview,
  showToast,
  embeddedInTab = false,
}) => {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(config.enabled);
  const expanded = embeddedInTab ? true : isExpanded;
  const [copiedThermal, setCopiedThermal] = useState<"zpl" | "tspl" | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  useEffect(() => {
    if (config.enabled) {
      setIsExpanded(true);
    }
  }, [config.enabled]);

  useEffect(() => {
    if (!expanded || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 640;
    const h =
      config.templateId === "compact_kirana"
        ? 320
        : config.templateId === "pharmacy_expiry"
        ? 360
        : 380;
    canvas.width = w;
    canvas.height = h;

    drawRetailStickerOnCanvas(ctx, {
      x: 0,
      y: 0,
      width: w,
      height: h,
      config,
      barcodeSource: barcodeCanvas,
      codeValue,
      showCodeValue: displayValue,
      foregroundColor,
      backgroundColor,
    });
  }, [
    expanded,
    config,
    barcodeCanvas,
    codeValue,
    displayValue,
    foregroundColor,
    backgroundColor,
  ]);

  const updateField = <K extends keyof RetailStickerConfig>(
    key: K,
    value: RetailStickerConfig[K]
  ) => {
    onChange({
      ...config,
      [key]: value,
    });
  };

  const handleToggleEnabled = () => {
    const nextEnabled = !config.enabled;
    onChange({
      ...config,
      enabled: nextEnabled,
    });
    if (nextEnabled) {
      setIsExpanded(true);
      showToast("Retail Sticker Mode enabled for A4 sheets and bulk PDF.");
    }
  };

  const renderOffscreenHiResCanvas = (): HTMLCanvasElement => {
    const offscreen = document.createElement("canvas");
    const w = 1280;
    const h =
      config.templateId === "compact_kirana"
        ? 640
        : config.templateId === "pharmacy_expiry"
        ? 720
        : 760;
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext("2d");
    if (ctx) {
      drawRetailStickerOnCanvas(ctx, {
        x: 0,
        y: 0,
        width: w,
        height: h,
        config,
        barcodeSource: barcodeCanvas,
        codeValue,
        showCodeValue: displayValue,
        foregroundColor,
        backgroundColor,
      });
    }
    return offscreen;
  };

  const handleDownloadStickerPng = () => {
    try {
      const hiRes = renderOffscreenHiResCanvas();
      const url = hiRes.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      const safeCode = (codeValue || "label").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 24);
      a.download = `Retail_Sticker_${config.templateId}_${safeCode}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Downloaded 300 DPI Retail Sticker PNG!");
    } catch {
      showToast("Could not export Retail Sticker PNG.");
    }
  };

  const handleDownloadStickerSvg = async () => {
    try {
      const rawSvg = await getBarcodeSvgMarkup();
      if (!rawSvg) {
        showToast("Barcode SVG is still generating — try again in a second.");
        return;
      }
      const stickerSvg = buildRetailStickerSvg({
        barcodeSvgMarkup: rawSvg,
        config,
        codeValue,
        showCodeValue: displayValue,
        foregroundColor,
        backgroundColor,
      });
      const blob = new Blob([stickerSvg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeCode = (codeValue || "label").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 24);
      a.download = `Retail_Sticker_${config.templateId}_${safeCode}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Downloaded True Vector Retail Sticker SVG!");
    } catch {
      showToast("Could not export Retail Sticker SVG.");
    }
  };

  const handleDownloadStickerPdf = async () => {
    setIsExportingPdf(true);
    try {
      const hiRes = renderOffscreenHiResCanvas();
      await exportSingleRetailStickerPdf({
        canvas: hiRes,
        config,
        codeValue,
      });
      showToast("Downloaded Retail Sticker PDF!");
    } catch {
      showToast("Could not export Retail Sticker PDF.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleCopyThermal = async (format: "zpl" | "tspl") => {
    const script =
      format === "zpl"
        ? buildRetailStickerThermalZpl({ codeValue, currentType, config })
        : buildRetailStickerThermalTspl({ codeValue, currentType, config });
    try {
      await navigator.clipboard.writeText(script);
      setCopiedThermal(format);
      showToast(`Copied ${format.toUpperCase()} retail sticker thermal command!`);
      setTimeout(() => setCopiedThermal(null), 1800);
    } catch {
      showToast(`Unable to copy ${format.toUpperCase()} command automatically.`);
    }
  };

  const handleApplySamplePreset = () => {
    onChange({
      ...config,
      enabled: true,
      storeName: config.storeName || "FRESH MART INDIA",
      productTitle: config.productTitle || "Organic Assam Tea 250g",
      mrp: config.mrp || "199",
      currency: config.currency || "INR",
      includeTaxText: true,
      skuNote: config.skuNote || "Net Wt: 250g",
      batchLot: config.batchLot || "B-2026-04",
      mfgDate: config.mfgDate || "12/2026",
      expiryDate: config.expiryDate || "12/2027",
    });
    showToast("Loaded sample retail MRP sticker details.");
  };

  const handleApplyIndianPreset = (preset: "kirana" | "d2c" | "pharma") => {
    if (preset === "kirana") {
      onChange({
        ...config,
        enabled: true,
        templateId: "compact_kirana",
        storeName: "APNA KIRANA STORE",
        productTitle: "Toor Dal Premium 1kg",
        mrp: "165",
        currency: "INR",
        includeTaxText: true,
        skuNote: "Net Wt: 1kg",
        batchLot: "KIR-26A",
        mfgDate: "12/2026",
        expiryDate: "06/2027",
      });
      showToast("Applied Kirana MRP (INR) sticker preset!");
      return;
    }
    if (preset === "d2c") {
      onChange({
        ...config,
        enabled: true,
        templateId: "classic_mrp",
        storeName: "DESI D2C BRAND",
        productTitle: "Cotton Kurta - Size L",
        mrp: "799",
        currency: "INR",
        includeTaxText: true,
        skuNote: "Size: L | Color: Navy",
        batchLot: "LOT-2026-D2C",
        mfgDate: "12/2026",
        expiryDate: "",
      });
      showToast("Applied D2C Apparel sticker preset!");
      return;
    }
    onChange({
      ...config,
      enabled: true,
      templateId: "pharmacy_expiry",
      storeName: "SEVA MEDICOS",
      productTitle: "Vitamin C 500mg Strip",
      mrp: "85",
      currency: "INR",
      includeTaxText: true,
      skuNote: "10 Tablets | Store Cool",
      batchLot: "RX26B09",
      mfgDate: "11/2026",
      expiryDate: "10/2028",
    });
    showToast("Applied Pharma EXP sticker preset!");
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_RETAIL_STICKER_CONFIG,
      enabled: config.enabled,
    });
    showToast("Retail sticker fields reset.");
  };

  const inputClass = `w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
  }`;

  const labelClass = `block text-[10px] font-extrabold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-300" : "text-slate-600"
  }`;

  return (
    <section
      className={`${embeddedInTab ? "" : "mt-5 "}rounded-2xl border transition-all min-w-0 max-w-full overflow-hidden ${
        config.enabled
          ? isDarkMode
            ? "bg-emerald-950/20 border-emerald-500/40"
            : "bg-emerald-50/60 border-emerald-300"
          : isDarkMode
          ? "bg-slate-900/50 border-slate-800"
          : "bg-slate-50 border-slate-200"
      }`}
      aria-label="Retail Sticker Builder"
    >
      {/* Header Row */}
      <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer bg-transparent border-none p-0 min-h-[44px]"
        >
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              config.enabled
                ? "bg-emerald-600 text-white"
                : isDarkMode
                ? "bg-slate-800 text-blue-400"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            <Tag className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs sm:text-sm font-black ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                Retail Sticker Builder (MRP, Title &amp; Expiry)
              </span>
              {config.enabled && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                  Active on A4
                </span>
              )}
            </div>
            <p className={`text-[11px] truncate ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Add Store Name, Product Title, MRP, Tax note, Batch, MFG &amp; Expiry for retail sheets.
            </p>
          </div>
          {!embeddedInTab && (expanded ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          ))}
        </button>

        <button
          type="button"
          onClick={handleToggleEnabled}
          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer shrink-0 ${
            config.enabled
              ? "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
              : isDarkMode
              ? "bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700"
              : "bg-white hover:bg-slate-100 text-slate-800 border-slate-300"
          }`}
          aria-pressed={config.enabled}
        >
          {config.enabled ? "Sticker Mode ON" : "Enable Sticker Mode"}
        </button>
      </div>

      {/* Body */}
      {expanded && (
        <div
          className={`px-3.5 sm:px-4 pb-4 pt-3 border-t space-y-4 min-w-0 ${
            isDarkMode ? "border-slate-800/80" : "border-slate-200"
          }`}
        >
          {/* Template Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className={labelClass}>Choose Retail Sticker Template</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApplyIndianPreset("kirana")}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    isDarkMode
                      ? "bg-slate-900 border-emerald-500/40 text-emerald-300 hover:bg-slate-800"
                      : "bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  Kirana MRP (INR)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyIndianPreset("d2c")}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    isDarkMode
                      ? "bg-slate-900 border-indigo-500/40 text-indigo-300 hover:bg-slate-800"
                      : "bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                  }`}
                >
                  D2C Apparel
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyIndianPreset("pharma")}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    isDarkMode
                      ? "bg-slate-900 border-amber-500/40 text-amber-300 hover:bg-slate-800"
                      : "bg-white border-amber-300 text-amber-700 hover:bg-amber-50"
                  }`}
                >
                  Pharma EXP
                </button>
                <button
                  type="button"
                  onClick={handleApplySamplePreset}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    isDarkMode
                      ? "bg-slate-900 border-slate-700 text-blue-400 hover:bg-slate-800"
                      : "bg-white border-slate-300 text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  Fill Sample MRP
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                      : "bg-white border-slate-300 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {RETAIL_STICKER_TEMPLATES.map((tpl) => {
                const active = config.templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        enabled: true,
                        templateId: tpl.id,
                      })
                    }
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-w-0 ${
                      active
                        ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/40"
                        : isDarkMode
                        ? "border-slate-800 bg-slate-950/60 hover:border-slate-600"
                        : "border-slate-200 bg-white hover:border-slate-400"
                    }`}
                  >
                    <p
                      className={`text-xs font-black truncate ${
                        active
                          ? "text-blue-400"
                          : isDarkMode
                          ? "text-white"
                          : "text-slate-900"
                      }`}
                    >
                      {tpl.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                      {tpl.subtitle}
                    </p>
                    <p className="text-[10px] font-bold text-emerald-500 mt-1">
                      {tpl.recommendedSizeMm}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fields + Live Sticker Preview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
            {/* Inputs */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <div>
                <label htmlFor="rs-store-name" className={labelClass}>
                  Store / Brand Name
                </label>
                <input
                  id="rs-store-name"
                  type="text"
                  maxLength={40}
                  value={config.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                  placeholder="e.g. Fresh Mart India"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="rs-product-title" className={labelClass}>
                  Product Title
                </label>
                <input
                  id="rs-product-title"
                  type="text"
                  maxLength={64}
                  value={config.productTitle}
                  onChange={(e) => updateField("productTitle", e.target.value)}
                  placeholder="e.g. Organic Assam Tea 250g"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="rs-mrp" className={labelClass}>
                  MRP / Retail Price
                </label>
                <div className="flex gap-1.5 min-w-0">
                  <select
                    aria-label="Retail sticker currency"
                    value={config.currency}
                    onChange={(e) =>
                      updateField("currency", e.target.value as RetailStickerCurrency)
                    }
                    className={`min-h-[42px] px-2 rounded-xl border text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 shrink-0 cursor-pointer ${
                      isDarkMode
                        ? "bg-slate-950 border-slate-700 text-white"
                        : "bg-white border-slate-300 text-slate-900"
                    }`}
                  >
                    {RETAIL_CURRENCY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="rs-mrp"
                    type="text"
                    maxLength={16}
                    value={config.mrp}
                    onChange={(e) => updateField("mrp", e.target.value)}
                    placeholder="e.g. 199.00"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rs-sku-note" className={labelClass}>
                  Net Wt / Size Note
                </label>
                <input
                  id="rs-sku-note"
                  type="text"
                  maxLength={28}
                  value={config.skuNote}
                  onChange={(e) => updateField("skuNote", e.target.value)}
                  placeholder="e.g. Net Wt: 500g / Pack of 2"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="rs-batch-lot" className={labelClass}>
                  Batch / Lot No.
                </label>
                <input
                  id="rs-batch-lot"
                  type="text"
                  maxLength={24}
                  value={config.batchLot}
                  onChange={(e) => updateField("batchLot", e.target.value)}
                  placeholder="e.g. B-2026-04"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 min-w-0">
                <div className="min-w-0">
                  <label htmlFor="rs-mfg-date" className={labelClass}>
                    MFG Date
                  </label>
                  <input
                    id="rs-mfg-date"
                    type="text"
                    maxLength={16}
                    value={config.mfgDate}
                    onChange={(e) => updateField("mfgDate", e.target.value)}
                    placeholder="MM/YYYY"
                    className={inputClass}
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="rs-expiry-date" className={labelClass}>
                    Expiry (EXP)
                  </label>
                  <input
                    id="rs-expiry-date"
                    type="text"
                    maxLength={16}
                    value={config.expiryDate}
                    onChange={(e) => updateField("expiryDate", e.target.value)}
                    placeholder="MM/YYYY"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="sm:col-span-2 flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={config.includeTaxText}
                    onChange={(e) => updateField("includeTaxText", e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                    Show &ldquo;(Incl. of all taxes)&rdquo;
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={config.showBorder}
                    onChange={(e) => updateField("showBorder", e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                    Solid sticker border
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={config.showCutGuides}
                    onChange={(e) => updateField("showCutGuides", e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                    Dashed cut guides
                  </span>
                </label>
              </div>
            </div>

            {/* Live Retail Sticker Preview & Actions */}
            <div className="lg:col-span-5 space-y-3 min-w-0">
              <div
                className={`p-3 rounded-2xl border flex flex-col items-center justify-center min-w-0 ${
                  isDarkMode
                    ? "bg-slate-950 border-slate-800"
                    : "bg-white border-slate-200 shadow-xs"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Live Retail Sticker Preview
                </span>
                <canvas
                  ref={previewCanvasRef}
                  className="w-full max-w-[340px] h-auto rounded-lg shadow-md border border-slate-200/80"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadStickerPng}
                  className="min-h-[44px] px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Sticker PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStickerSvg}
                  className="min-h-[44px] px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Vector SVG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStickerPdf}
                  disabled={isExportingPdf}
                  className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>{isExportingPdf ? "Exporting..." : "Sticker PDF"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!config.enabled) {
                      onChange({ ...config, enabled: true });
                    }
                    onOpenA4Preview();
                  }}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isDarkMode
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                      : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                  }`}
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>A4 Sheet</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyThermal("zpl")}
                  className={`min-h-[40px] px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {copiedThermal === "zpl" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Copy ZPL II</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyThermal("tspl")}
                  className={`min-h-[40px] px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {copiedThermal === "tspl" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Copy TSPL</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
