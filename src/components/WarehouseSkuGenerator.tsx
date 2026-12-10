// ============================================================================
// DEDICATED WAREHOUSE SKU BARCODE GENERATOR (PREFIX & BATCH SUPPORT)
// ============================================================================
// Features:
// 1. Structured SKU builder with warehouse prefix, bin/zone tag, start index,
//    zero-padding, and batch count (1-250 items).
// 2. Live scannable canvas preview for any item in the generated SKU batch.
// 3. 1-click handoff to Bulk Batch Creator, Studio, PNG download, or safe CSV.
// ============================================================================

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Boxes, Download, Layers, ArrowUpRight, ChevronLeft, ChevronRight, FileSpreadsheet } from "lucide-react";
import { renderJsBarcode, renderBwipJs } from "../lib/dynamicEngines";
import { sanitizeBarcodeInput, sanitizeCsvCell, stripDangerousCharacters } from "../lib/sanitizer";
import { getISTTimestamp } from "../lib/safetyBackup";

interface WarehouseSkuGeneratorProps {
  isDarkMode: boolean;
  onSendBatchToBulk: (skus: string[], targetFormat: string) => void;
  onLoadSingleSkuInStudio: (sku: string, targetFormat: string) => void;
  showToast: (msg: string) => void;
}

const MAX_BATCH_SIZE = 250;

export const WarehouseSkuGenerator: React.FC<WarehouseSkuGeneratorProps> = ({
  isDarkMode,
  onSendBatchToBulk,
  onLoadSingleSkuInStudio,
  showToast,
}) => {
  const [prefix, setPrefix] = useState<string>("WH-A1-");
  const [binLocation, setBinLocation] = useState<string>("RACK-04");
  const [startNumber, setStartNumber] = useState<number>(1001);
  const [batchCount, setBatchCount] = useState<number>(12);
  const [padDigits, setPadDigits] = useState<number>(5);
  const [symbology, setSymbology] = useState<"CODE128" | "CODE39" | "GS1_128">("CODE128");
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const skuBatch = useMemo(() => {
    const safePrefix = stripDangerousCharacters(prefix).toUpperCase().slice(0, 18);
    const safeCount = Math.max(1, Math.min(MAX_BATCH_SIZE, batchCount));
    const safePad = Math.max(2, Math.min(10, padDigits));
    const list: string[] = [];

    for (let i = 0; i < safeCount; i++) {
      const seq = String(Math.max(0, startNumber) + i).padStart(safePad, "0");
      const rawSku = symbology === "GS1_128" ? `(21)${safePrefix}${seq}` : `${safePrefix}${seq}`;
      const { sanitized } = sanitizeBarcodeInput(rawSku, symbology);
      if (sanitized) list.push(sanitized);
    }
    return list;
  }, [prefix, startNumber, batchCount, padDigits, symbology]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, skuBatch.length - 1));
  const selectedSku = skuBatch[safeActiveIndex] || "WH-A1-01001";

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !selectedSku) return;

    let cancelled = false;
    const draw = async () => {
      try {
        if (symbology === "GS1_128") {
          await renderBwipJs(canvas, {
            bcid: "gs1-128",
            text: selectedSku,
            scale: 2,
            height: 14,
            includetext: true,
            textxalign: "center",
            barcolor: "000000",
            backgroundcolor: "ffffff",
          });
        } else {
          await renderJsBarcode(canvas, selectedSku, {
            format: symbology,
            lineColor: "#000000",
            background: "#ffffff",
            width: 2,
            height: 62,
            displayValue: true,
            fontSize: 13,
            margin: 10,
          });
        }
      } catch {
        if (!cancelled) {
          await renderJsBarcode(canvas, selectedSku, {
            format: "CODE128",
            lineColor: "#000000",
            background: "#ffffff",
            width: 2,
            height: 62,
            displayValue: true,
            fontSize: 13,
            margin: 10,
          }).catch(() => {});
        }
      }
    };
    draw();
    return () => {
      cancelled = true;
    };
  }, [selectedSku, symbology]);

  const handleDownloadPreviewPng = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `SKU_${selectedSku.replace(/[^A-Za-z0-9_-]/g, "_")}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded PNG label for ${selectedSku}`);
  };

  const handleExportWarehouseCsv = () => {
    if (skuBatch.length === 0) return;
    const timestamp = getISTTimestamp();
    const safeBin = sanitizeCsvCell(binLocation || "MAIN-WH");
    const headers = ["Batch Index", "SKU Barcode", "Warehouse Bin / Zone", "Symbology", "Generated (IST)"];
    const rows = skuBatch.map((sku, idx) => [
      idx + 1,
      `"${sanitizeCsvCell(sku).replace(/"/g, '""')}"`,
      `"${safeBin.replace(/"/g, '""')}"`,
      `"${symbology}"`,
      `"${timestamp}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `warehouse_sku_batch_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${skuBatch.length} warehouse SKUs to CSV.`);
  };

  const inputClass = `w-full min-w-0 min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500 ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
  }`;

  return (
    <section
      aria-label="Dedicated Warehouse SKU Barcode Generator"
      className={`w-full max-w-full min-w-0 rounded-2xl border p-4 sm:p-6 space-y-5 shadow-lg ${
        isDarkMode ? "bg-slate-900/75 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 uppercase tracking-wider">
            <Boxes className="w-4 h-4 shrink-0" />
            <span>Warehouse Item Labeling • Prefix &amp; Batch SKU Studio</span>
          </div>
          <h2 className={`text-lg sm:text-xl font-black mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Dedicated Warehouse SKU Barcode Generator
          </h2>
          <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Generate scannable warehouse item SKUs with custom aisle/bin prefixes, inspect live barcodes, and push batches directly to ZIP/A4 sticker export.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportWarehouseCsv}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 shrink-0" />
          <span>Export SKU CSV ({skuBatch.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="wh-sku-prefix" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                SKU Prefix
              </label>
              <input
                id="wh-sku-prefix"
                type="text"
                value={prefix}
                onChange={(e) => {
                  setPrefix(e.target.value.slice(0, 18));
                  setActiveIndex(0);
                }}
                placeholder="WH-A1-"
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="wh-bin-tag" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Warehouse Bin / Zone Tag
              </label>
              <input
                id="wh-bin-tag"
                type="text"
                value={binLocation}
                onChange={(e) => setBinLocation(e.target.value.slice(0, 24))}
                placeholder="RACK-04"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="min-w-0">
              <label htmlFor="wh-start" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Start #
              </label>
              <input
                id="wh-start"
                type="number"
                min={0}
                value={startNumber}
                onChange={(e) => setStartNumber(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="wh-count" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Batch Size
              </label>
              <input
                id="wh-count"
                type="number"
                min={1}
                max={MAX_BATCH_SIZE}
                value={batchCount}
                onChange={(e) => setBatchCount(Math.max(1, Math.min(MAX_BATCH_SIZE, parseInt(e.target.value, 10) || 1)))}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="wh-pad" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Zero Pad
              </label>
              <input
                id="wh-pad"
                type="number"
                min={2}
                max={10}
                value={padDigits}
                onChange={(e) => setPadDigits(Math.max(2, Math.min(10, parseInt(e.target.value, 10) || 4)))}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="wh-symbology" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Format
              </label>
              <select
                id="wh-symbology"
                value={symbology}
                onChange={(e) => setSymbology(e.target.value as "CODE128" | "CODE39" | "GS1_128")}
                className={inputClass}
              >
                <option value="CODE128">Code 128</option>
                <option value="CODE39">Code 39</option>
                <option value="GS1_128">GS1-128</option>
              </select>
            </div>
          </div>

          {/* Interactive Batch Selector Pills */}
          <div className={`p-3 rounded-xl border ${isDarkMode ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
              <span>Generated Batch SKUs (Click any SKU to preview)</span>
              <span className="font-mono">{skuBatch.length} item(s)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {skuBatch.map((sku, idx) => (
                <button
                  key={`${sku}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                    safeActiveIndex === idx
                      ? "bg-blue-600 text-white"
                      : isDarkMode
                        ? "bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800"
                        : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {sku}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSendBatchToBulk(skuBatch, symbology)}
              className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Push {skuBatch.length} SKUs to Bulk Print / ZIP</span>
            </button>
            <button
              type="button"
              onClick={() => onLoadSingleSkuInStudio(selectedSku, symbology)}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800" : "bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100"
              }`}
            >
              <ArrowUpRight className="w-4 h-4 shrink-0" />
              <span>Open SKU in Studio</span>
            </button>
          </div>
        </div>

        {/* Right Live Preview Card */}
        <div className={`lg:col-span-5 rounded-2xl border p-4 space-y-3 min-w-0 ${
          isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
        }`}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-400 truncate">
              Item {safeActiveIndex + 1} of {skuBatch.length} • {binLocation || "WAREHOUSE"}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Previous SKU"
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                disabled={safeActiveIndex <= 0}
                className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next SKU"
                onClick={() => setActiveIndex((prev) => Math.min(skuBatch.length - 1, prev + 1))}
                disabled={safeActiveIndex >= skuBatch.length - 1}
                className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-center overflow-hidden min-h-[124px]">
            <canvas ref={previewCanvasRef} aria-label={`SKU barcode preview for ${selectedSku}`} className="max-w-full h-auto block mx-auto" />
          </div>

          <button
            type="button"
            onClick={handleDownloadPreviewPng}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download Label PNG ({selectedSku})</span>
          </button>
        </div>
      </div>
    </section>
  );
};
