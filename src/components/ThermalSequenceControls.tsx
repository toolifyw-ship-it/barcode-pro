// ============================================================================
// SMART SEQUENCE GENERATOR & THERMAL PRINTER PRECISION CONTROLS
// ============================================================================
// Features:
// 1. Start-to-End serial sequence generator with zero-padding, prefix, suffix,
//    and 1-click handoff to Bulk Batch Creator or clipboard.
// 2. Thermal calibration controls: 203/300/600 DPI, 0/90/180/270 deg rotation,
//    Quiet Zone margin slider, and X-Dimension bar precision synced to Studio.
// 3. Responsive 360px-1440px+ layout with 44px touch targets and zero fake data.
// ============================================================================

import React, { useState, useMemo } from "react";
import { Printer, RotateCw, Sliders, ListOrdered, Layers, Copy, Download, Terminal } from "lucide-react";
import {
  generateThermalPrinterScript,
  type ThermalLabelPresetId,
  type ThermalLanguage,
} from "../lib/thermalCommands";

interface ThermalSequenceControlsProps {
  isDarkMode: boolean;
  currentType: string;
  userInput?: string;
  customLabelTag?: string;
  scaleFactor: number;
  backgroundColor: string;
  onScaleChange: (nextScale: number) => void;
  onSendSequenceToBulk: (lines: string[]) => void;
  showToast: (msg: string) => void;
}

type ThermalDpi = 203 | 300 | 600;
type RotationDeg = 0 | 90 | 180 | 270;

const MAX_SEQUENCE_ITEMS = 500;

export const ThermalSequenceControls: React.FC<ThermalSequenceControlsProps> = ({
  isDarkMode,
  currentType,
  userInput = "",
  customLabelTag = "",
  scaleFactor,
  backgroundColor,
  onScaleChange,
  onSendSequenceToBulk,
  showToast,
}) => {
  // Collapsible defaults (keeps homepage compact; HTML remains accessible)
  const [isThermalOpen, setIsThermalOpen] = useState<boolean>(false);
  const [isSequenceOpen, setIsSequenceOpen] = useState<boolean>(false);

  // Thermal Printer Settings
  const [dpi, setDpi] = useState<ThermalDpi>(300);
  const [rotation, setRotation] = useState<RotationDeg>(0);
  const [quietZonePx, setQuietZonePx] = useState<number>(16);
  const [showPrinterScript, setShowPrinterScript] = useState<boolean>(false);
  const [thermalLang, setThermalLang] = useState<ThermalLanguage>("zpl");
  const [labelStockPreset, setLabelStockPreset] = useState<ThermalLabelPresetId>("100x50");

  // Smart Serial Sequence Generator State
  const [prefix, setPrefix] = useState<string>("SKU-");
  const [startNum, setStartNum] = useState<number>(1);
  const [endNum, setEndNum] = useState<number>(25);
  const [stepBy, setStepBy] = useState<number>(1);
  const [padLength, setPadLength] = useState<number>(4);
  const [suffix, setSuffix] = useState<string>("");

  const dotsPerMm = useMemo(() => {
    if (dpi === 203) return 8.0;
    if (dpi === 600) return 23.62;
    return 11.81;
  }, [dpi]);

  const xDimensionMm = useMemo(() => {
    const pxWidth = Math.max(1, scaleFactor);
    const mils = (pxWidth / dpi) * 1000;
    return {
      mm: ((pxWidth / dpi) * 25.4).toFixed(2),
      mil: mils.toFixed(1),
    };
  }, [scaleFactor, dpi]);

  const generatedSequence = useMemo(() => {
    const safeStep = Math.max(1, stepBy);
    const low = Math.min(startNum, endNum);
    const high = Math.max(startNum, endNum);
    const items: string[] = [];
    for (let n = low; n <= high && items.length < MAX_SEQUENCE_ITEMS; n += safeStep) {
      const padded = String(n).padStart(Math.max(1, Math.min(12, padLength)), "0");
      items.push(`${prefix}${padded}${suffix}`);
    }
    return items;
  }, [prefix, startNum, endNum, stepBy, padLength, suffix]);

  const thermalScript = useMemo(
    () =>
      generateThermalPrinterScript({
        language: thermalLang,
        barcodeType: currentType,
        payload: userInput,
        customLabelTag,
        dpi,
        rotation,
        scaleFactor,
        labelPreset: labelStockPreset,
      }),
    [thermalLang, currentType, userInput, customLabelTag, dpi, rotation, scaleFactor, labelStockPreset]
  );

  const handleCopyThermalScript = async () => {
    try {
      await navigator.clipboard.writeText(thermalScript);
      showToast(`Copied ${thermalLang.toUpperCase()} thermal command script to clipboard.`);
    } catch {
      showToast("Unable to copy thermal script.");
    }
  };

  const handleDownloadThermalScript = () => {
    const ext = thermalLang === "zpl" ? "zpl" : "tspl";
    const blob = new Blob([thermalScript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `barcoder_label_${dpi}dpi.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${thermalLang.toUpperCase()} printer script (.${ext}).`);
  };

  const handleExportThermalPng = () => {
    const sourceCanvas = document.getElementById(
      currentType === "QR" ? "qrcode-canvas" : "barcode"
    ) as HTMLCanvasElement | null;

    if (!sourceCanvas || sourceCanvas.width === 0 || sourceCanvas.height === 0) {
      showToast("Generate a barcode preview first before exporting calibrated thermal PNG.");
      return;
    }

    const isQuarterTurn = rotation === 90 || rotation === 270;
    const baseW = sourceCanvas.width;
    const baseH = sourceCanvas.height;
    const outW = (isQuarterTurn ? baseH : baseW) + quietZonePx * 2;
    const outH = (isQuarterTurn ? baseW : baseH) + quietZonePx * 2;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = outW;
    exportCanvas.height = outH;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = backgroundColor || "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(sourceCanvas, -baseW / 2, -baseH / 2);

    const url = exportCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `barcoder_thermal_${dpi}dpi_${rotation}deg.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${dpi} DPI thermal PNG (${rotation} deg, ${quietZonePx}px quiet zone).`);
  };

  const handleCopySequence = async () => {
    if (generatedSequence.length === 0) return;
    try {
      await navigator.clipboard.writeText(generatedSequence.join("\n"));
      showToast(`Copied ${generatedSequence.length} sequential barcodes to clipboard.`);
    } catch {
      showToast("Unable to copy sequence list.");
    }
  };

  const inputClass = `w-full min-w-0 px-3 py-2 rounded-xl border text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
  }`;

  return (
    <section
      aria-label="Thermal Print Calibration and Smart Sequence Generator"
      className={`w-full max-w-full min-w-0 rounded-2xl border p-4 space-y-4 ${
        isDarkMode ? "bg-slate-900/50 border-slate-800 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
      }`}
    >
      {/* Thermal Printer Precision Section */}
      <div className="space-y-3 border-b pb-3 border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setIsThermalOpen((prev) => !prev)}
          aria-expanded={isThermalOpen}
          className="w-full min-h-[44px] flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-500">
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>Thermal Label Calibration</span>
          </span>
          <span className="text-[10px] font-mono font-bold text-emerald-500">
            {dpi} DPI • {isThermalOpen ? "Hide ▲" : "Expand ▼"}
          </span>
        </button>

        <div className={isThermalOpen ? "space-y-3" : "hidden"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* DPI Picker */}
          <div className="space-y-1.5 min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Thermal Printhead DPI
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {([203, 300, 600] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDpi(d)}
                  className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    dpi === d
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isDarkMode
                        ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {d} DPI
                </button>
              ))}
            </div>
          </div>

          {/* Rotation Selector */}
          <div className="space-y-1.5 min-w-0">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <RotateCw className="w-3 h-3" />
              <span>Export Orientation</span>
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {([0, 90, 180, 270] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setRotation(deg)}
                  className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    rotation === deg
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isDarkMode
                        ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {deg}&deg;
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* X-Dimension & Quiet Zone Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1 min-w-0">
            <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
              <label htmlFor="thermalXDimSlider" className="flex items-center gap-1"><Sliders className="w-3 h-3" /> X-Dimension Density</label>
              <span className="font-mono text-blue-500">{scaleFactor.toFixed(1)}x</span>
            </div>
            <input
              id="thermalXDimSlider"
              type="range"
              min="1"
              max="5"
              step="0.5"
              value={scaleFactor}
              onChange={(e) => onScaleChange(parseFloat(e.target.value))}
              aria-label="X-Dimension bar width precision"
              className="w-full accent-blue-600 cursor-pointer h-2"
            />
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
              <label htmlFor="thermalQuietZoneSlider">Quiet Zone Margin</label>
              <span className="font-mono text-emerald-500">{quietZonePx} px</span>
            </div>
            <input
              id="thermalQuietZoneSlider"
              type="range"
              min="0"
              max="40"
              step="2"
              value={quietZonePx}
              onChange={(e) => setQuietZonePx(parseInt(e.target.value, 10))}
              aria-label="Quiet Zone margin in pixels"
              className="w-full accent-emerald-600 cursor-pointer h-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportThermalPng}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Thermal PNG ({dpi} DPI • {rotation}&deg;)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrinterScript((prev) => !prev)}
            aria-expanded={showPrinterScript}
            className={`w-full min-h-[44px] px-4 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              showPrinterScript
                ? "bg-indigo-600 border-indigo-600 text-white"
                : isDarkMode
                  ? "bg-slate-950 border-slate-700 text-indigo-300 hover:bg-slate-800"
                  : "bg-white border-slate-300 text-indigo-700 hover:bg-slate-100"
            }`}
          >
            <Terminal className="w-4 h-4 shrink-0" />
            <span>ZPL II / TSPL Thermal Script</span>
          </button>
        </div>

        {showPrinterScript && (
          <div className={`p-3 sm:p-3.5 rounded-xl border space-y-2.5 min-w-0 max-w-full ${
            isDarkMode ? "bg-slate-950/90 border-slate-800" : "bg-white border-slate-300"
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {([
                  { id: "zpl", label: "ZPL II (Zebra)" },
                  { id: "tspl", label: "TSPL (TSC / Godex)" },
                ] as const).map((langOpt) => (
                  <button
                    key={langOpt.id}
                    type="button"
                    onClick={() => setThermalLang(langOpt.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                      thermalLang === langOpt.id
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : isDarkMode
                          ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                          : "bg-slate-100 border-slate-300 text-slate-700"
                    }`}
                  >
                    {langOpt.label}
                  </button>
                ))}
              </div>

              <label htmlFor="thermalStockSelect" className="sr-only">Thermal label stock dimensions</label>
              <select
                id="thermalStockSelect"
                value={labelStockPreset}
                onChange={(e) => setLabelStockPreset(e.target.value as ThermalLabelPresetId)}
                aria-label="Thermal label stock dimensions"
                className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold outline-none ${
                  isDarkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-800"
                }`}
              >
                <option value="50x25">50 × 25 mm (Retail SKU)</option>
                <option value="100x50">100 × 50 mm (Warehouse)</option>
                <option value="100x150">100 × 150 mm (4×6 Shipping)</option>
              </select>
            </div>

            <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 border border-slate-800 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-40 select-all whitespace-pre">
              {thermalScript}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyThermalScript}
                className="min-h-[40px] flex-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>Copy {thermalLang.toUpperCase()}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadThermalScript}
                className={`min-h-[40px] flex-1 px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDarkMode ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800" : "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
                }`}
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Download .{thermalLang}</span>
              </button>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Smart Serial Sequence Generator */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setIsSequenceOpen((prev) => !prev)}
          aria-expanded={isSequenceOpen}
          className="w-full min-h-[44px] flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-500">
            <ListOrdered className="w-3.5 h-3.5 shrink-0" />
            <span>Smart Start-to-End Sequence Generator</span>
          </span>
          <span className="text-[10px] font-mono font-bold text-slate-400">
            {generatedSequence.length} item(s) • {isSequenceOpen ? "Hide ▲" : "Expand ▼"}
          </span>
        </button>

        <div className={isSequenceOpen ? "space-y-3" : "hidden"}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <div className="min-w-0">
            <label htmlFor="seq-prefix" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Prefix</label>
            <input id="seq-prefix" type="text" value={prefix} onChange={(e) => setPrefix(e.target.value.slice(0, 16))} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="seq-start" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Start #</label>
            <input id="seq-start" type="number" min={0} value={startNum} onChange={(e) => setStartNum(Math.max(0, parseInt(e.target.value, 10) || 0))} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="seq-end" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">End #</label>
            <input id="seq-end" type="number" min={0} value={endNum} onChange={(e) => setEndNum(Math.max(0, parseInt(e.target.value, 10) || 0))} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="seq-step" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Step</label>
            <input id="seq-step" type="number" min={1} max={100} value={stepBy} onChange={(e) => setStepBy(Math.max(1, parseInt(e.target.value, 10) || 1))} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="seq-pad" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Zero Pad</label>
            <input id="seq-pad" type="number" min={1} max={12} value={padLength} onChange={(e) => setPadLength(Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 1)))} className={inputClass} />
          </div>
          <div className="min-w-0">
            <label htmlFor="seq-suffix" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Suffix</label>
            <input id="seq-suffix" type="text" value={suffix} onChange={(e) => setSuffix(e.target.value.slice(0, 16))} className={inputClass} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => generatedSequence.length > 0 && onSendSequenceToBulk(generatedSequence)}
            disabled={generatedSequence.length === 0}
            className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Send {generatedSequence.length} Items to Bulk Batch</span>
          </button>

          <button
            type="button"
            onClick={handleCopySequence}
            disabled={generatedSequence.length === 0}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Copy className="w-3.5 h-3.5 shrink-0" />
            <span>Copy List</span>
          </button>
        </div>
        </div>
      </div>
    </section>
  );
};
