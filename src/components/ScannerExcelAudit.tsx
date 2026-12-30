// ============================================================================
// WAREHOUSE PHONE SCANNER-TO-EXCEL / CSV AUDIT MODE
// ============================================================================
// Features:
// 1. Continuous audit log tracking scanned barcodes, quantities, and IST timestamps.
// 2. Offline-first client-side CSV / Excel spreadsheet export.
// 3. Fully responsive layout with zero horizontal overflow and 44px touch targets.
// ============================================================================

import React, { useState, useEffect } from "react";
import { getISTTimestamp } from "../lib/safetyBackup";
import { exportRowsToXlsx } from "../lib/excelHelper";

export interface ScanAuditItem {
  id: string;
  barcode: string;
  format: string;
  quantity: number;
  scannedAtIST: string;
  notes: string;
}

interface ScannerExcelAuditProps {
  isDarkMode: boolean;
  showToast: (msg: string) => void;
  latestScannedCode?: string;
  latestScannedFormat?: string;
}

const STORAGE_KEY = "barcoderProScanAuditLogs";

export const ScannerExcelAudit: React.FC<ScannerExcelAuditProps> = ({
  isDarkMode,
  showToast,
  latestScannedCode,
  latestScannedFormat,
}) => {
  const [auditItems, setAuditItems] = useState<ScanAuditItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [manualInput, setManualInput] = useState<string>("");
  const [manualFormat, setManualFormat] = useState<string>("CODE128");
  const [manualQty, setManualQty] = useState<number>(1);
  const [manualNotes, setManualNotes] = useState<string>("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auditItems));
    } catch {}
  }, [auditItems]);

  // Automatically append latest camera scan if provided and not duplicate of immediate last
  useEffect(() => {
    if (!latestScannedCode || !latestScannedCode.trim()) return;
    const code = latestScannedCode.trim();
    const format = latestScannedFormat || "QR/BARCODE";
    const timestamp = getISTTimestamp();

    setAuditItems((prev) => {
      // Check if exact same code was scanned in last 2 seconds to avoid double trigger
      if (prev.length > 0 && prev[0].barcode === code && Date.now() - new Date(prev[0].scannedAtIST).getTime() < 2000) {
        return prev;
      }
      const newItem: ScanAuditItem = {
        id: "scan_" + Math.random().toString(36).substring(2, 9),
        barcode: code,
        format,
        quantity: 1,
        scannedAtIST: timestamp,
        notes: "Camera Scanner Lens",
      };
      return [newItem, ...prev];
    });
    showToast(`📦 Logged scan: ${code} (${format})`);
  }, [latestScannedCode, latestScannedFormat]);

  const handleAddManualScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = manualInput.trim();
    if (!code) {
      showToast("❌ Please enter a valid barcode or SKU.");
      return;
    }

    const newItem: ScanAuditItem = {
      id: "scan_" + Math.random().toString(36).substring(2, 9),
      barcode: code,
      format: manualFormat,
      quantity: Math.max(1, manualQty),
      scannedAtIST: getISTTimestamp(),
      notes: manualNotes.trim() || "Manual Inventory Entry",
    };

    setAuditItems((prev) => [newItem, ...prev]);
    setManualInput("");
    setManualQty(1);
    setManualNotes("");
    showToast(`✅ Added audit item: ${code}`);
  };

  const handleRemoveItem = (id: string) => {
    setAuditItems((prev) => prev.filter((item) => item.id !== id));
    showToast("🗑️ Audit item removed.");
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all scanned audit items?")) {
      setAuditItems([]);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      showToast("🧹 Audit sheet cleared.");
    }
  };

  const handleExportCsv = () => {
    if (auditItems.length === 0) {
      showToast("⚠️ No scanned items to export.");
      return;
    }

    const headers = ["Barcode / SKU", "Format", "Quantity", "Scanned Timestamp (IST)", "Notes / Location"];
    const rows = auditItems.map((item) => [
      `"${item.barcode.replace(/"/g, '""')}"`,
      `"${item.format}"`,
      item.quantity,
      `"${item.scannedAtIST}"`,
      `"${(item.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `barcoder_pro_warehouse_audit_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("📥 Inventory audit CSV downloaded successfully!");
  };

  const handleExportXlsx = async () => {
    if (auditItems.length === 0) {
      showToast("⚠️ No scanned items to export.");
      return;
    }
    try {
      const headers = ["Barcode / SKU", "Format", "Quantity", "Scanned Timestamp (IST)", "Notes / Location"];
      const rows = auditItems.map((item) => [
        item.barcode,
        item.format,
        item.quantity,
        item.scannedAtIST,
        item.notes || "",
      ]);
      await exportRowsToXlsx({
        headers,
        rows,
        fileName: `barcoder_pro_warehouse_audit_${new Date().toISOString().slice(0, 10)}.xlsx`,
        sheetName: "Warehouse Audit",
        columnWidths: [24, 14, 12, 26, 28],
      });
      showToast("📗 Excel (.xlsx) audit sheet downloaded!");
    } catch {
      showToast("❌ Could not export Excel (.xlsx). Please try CSV.");
    }
  };

  const totalQuantity = auditItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={`w-full rounded-2xl border p-4 sm:p-6 space-y-6 shadow-xl ${
      isDarkMode ? "bg-slate-950 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-900"
    }`}>
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-slate-800/60">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
            <span>📊</span>
            <span>Warehouse Audit Mode • Phone Scanner to Excel / CSV</span>
          </div>
          <h2 className={`text-xl sm:text-2xl font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Continuous Inventory Audit Sheet
          </h2>
          <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Continuously scan barcodes via camera lens or manual input, track item quantities &amp; timestamps, and export directly to Excel or CSV offline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportXlsx}
            disabled={auditItems.length === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg cursor-pointer transition-all min-h-[44px]"
          >
            <span>📗</span>
            <span>Export Excel .xlsx ({auditItems.length})</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={auditItems.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-extrabold text-xs flex items-center gap-1.5 shadow cursor-pointer transition-all min-h-[44px]"
          >
            <span>📥</span>
            <span>CSV ({auditItems.length})</span>
          </button>
          {auditItems.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-3 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 text-xs font-bold cursor-pointer transition-all min-h-[44px]"
            >
              Clear Log
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Unique Barcodes Logged</div>
          <div className="text-2xl font-black text-blue-400 mt-1">{auditItems.length}</div>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Total Unit Quantity</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{totalQuantity}</div>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Storage Mode</div>
          <div className="text-sm font-bold text-amber-400 mt-1">100% Offline LocalStorage</div>
        </div>
      </div>

      {/* Manual Entry Form */}
      <form onSubmit={handleAddManualScan} className={`p-4 rounded-xl border space-y-3 ${
        isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"
      }`}>
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Quick Manual Barcode / SKU Entry</div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            required
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Scan or type barcode / SKU..."
            className={`px-3 py-2.5 rounded-xl border text-xs font-mono outline-none min-h-[44px] ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-white border-slate-300 text-slate-900 focus:border-blue-600"
            }`}
          />
          <select
            value={manualFormat}
            onChange={(e) => setManualFormat(e.target.value)}
            className={`px-3 py-2.5 rounded-xl border text-xs outline-none min-h-[44px] ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-white border-slate-300 text-slate-900 focus:border-blue-600"
            }`}
          >
            <option value="CODE128">Code 128</option>
            <option value="EAN13">EAN-13</option>
            <option value="UPC">UPC-A</option>
            <option value="QR">QR Code</option>
            <option value="GS1_128">GS1-128</option>
            <option value="CODE39">Code 39</option>
          </select>
          <input
            type="number"
            min="1"
            max="9999"
            value={manualQty}
            onChange={(e) => setManualQty(parseInt(e.target.value, 10) || 1)}
            placeholder="Qty"
            className={`px-3 py-2.5 rounded-xl border text-xs font-mono outline-none min-h-[44px] ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-white border-slate-300 text-slate-900 focus:border-blue-600"
            }`}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs shadow cursor-pointer transition-all min-h-[44px]"
          >
            + Log Scan
          </button>
        </div>
      </form>

      {/* Audit Log Table */}
      <div className="rounded-xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto max-w-full">
          <table className="w-full text-left text-xs text-slate-300 min-w-[640px]">
            <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Barcode / SKU</th>
                <th className="p-3">Format</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Timestamp (IST)</th>
                <th className="p-3">Notes / Source</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-950/60 font-mono">
              {auditItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 font-sans text-xs">
                    No items scanned yet. Use the camera scanner lens or quick manual entry above to build your Excel audit sheet.
                  </td>
                </tr>
              ) : (
                auditItems.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3 text-slate-500 font-bold">{auditItems.length - index}</td>
                    <td className="p-3 text-white font-bold">{item.barcode}</td>
                    <td className="p-3 text-blue-400">{item.format}</td>
                    <td className="p-3 text-emerald-400 font-bold">{item.quantity}</td>
                    <td className="p-3 text-slate-400">{item.scannedAtIST}</td>
                    <td className="p-3 text-slate-300 font-sans text-xs">{item.notes}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[11px] font-bold cursor-pointer transition-colors"
                        title="Remove item"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
