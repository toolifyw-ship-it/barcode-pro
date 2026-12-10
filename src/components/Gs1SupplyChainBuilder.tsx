// ============================================================================
// GS1-128 & SUPPLY CHAIN APPLICATION IDENTIFIER (AI) BUILDER
// ============================================================================
// Features:
// 1. Interactive builder for (01) GTIN-14, (10) Batch/Lot, (17) Expiry YYMMDD,
//    (21) Serial Number, and optional (00) SSCC-18 Pallet Logistic Unit.
// 2. Real-time GS1 Modulo-10 check-digit calculator and validation.
// 3. Responsive 360px-1440px+ layout with 44px touch targets and zero fake data.
// ============================================================================

import React, { useState, useMemo } from "react";
import { PackageCheck, CheckCircle2, AlertTriangle, Copy, Wand2, Layers } from "lucide-react";

interface Gs1SupplyChainBuilderProps {
  isDarkMode: boolean;
  onApplyGs1Payload: (payload: string) => void;
  showToast: (msg: string) => void;
}

type Gs1PresetMode = "supply_chain" | "pharma_track" | "pallet_sscc";

/** Computes standard GS1 Modulo-10 check digit for any body of digits (e.g., 13 for GTIN-14 or 17 for SSCC-18). */
export function computeGs1Mod10CheckDigit(digitsBody: string): string {
  const clean = digitsBody.replace(/\D/g, "");
  if (!clean) return "0";
  let sum = 0;
  for (let i = 0; i < clean.length; i++) {
    const digit = Number(clean[clean.length - 1 - i]);
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return String((10 - (sum % 10)) % 10);
}

/** Validates a full GS1 numeric code (GTIN-14 or SSCC-18) including its trailing check digit. */
function validateGs1CheckDigit(fullCode: string, expectedLength: number): { valid: boolean; expectedDigit: string } {
  const digits = fullCode.replace(/\D/g, "");
  if (digits.length !== expectedLength) {
    return { valid: false, expectedDigit: "" };
  }
  const body = digits.slice(0, expectedLength - 1);
  const actual = digits.slice(expectedLength - 1);
  const expected = computeGs1Mod10CheckDigit(body);
  return { valid: actual === expected, expectedDigit: expected };
}

function isoDateToGs1YyMmDd(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  return `${isoDate.slice(2, 4)}${isoDate.slice(5, 7)}${isoDate.slice(8, 10)}`;
}

export const Gs1SupplyChainBuilder: React.FC<Gs1SupplyChainBuilderProps> = ({
  isDarkMode,
  onApplyGs1Payload,
  showToast,
}) => {
  const [presetMode, setPresetMode] = useState<Gs1PresetMode>("supply_chain");
  const [sscc18, setSscc18] = useState<string>("000123456000000018");
  const [gtin14, setGtin14] = useState<string>("00012345678905");
  const [batchLot, setBatchLot] = useState<string>("LOT2026A");
  const [expiryIso, setExpiryIso] = useState<string>("2027-12-31");
  const [serialNumber, setSerialNumber] = useState<string>("SN000101");

  const sanitizedGtin = gtin14.replace(/\D/g, "").slice(0, 14);
  const sanitizedSscc = sscc18.replace(/\D/g, "").slice(0, 18);
  const sanitizedBatch = batchLot.replace(/[^A-Za-z0-9\-_.]/g, "").slice(0, 20);
  const sanitizedSerial = serialNumber.replace(/[^A-Za-z0-9\-_.]/g, "").slice(0, 20);
  const expiryYyMmDd = isoDateToGs1YyMmDd(expiryIso);

  const gtinValidation = useMemo(() => validateGs1CheckDigit(sanitizedGtin, 14), [sanitizedGtin]);
  const ssccValidation = useMemo(() => validateGs1CheckDigit(sanitizedSscc, 18), [sanitizedSscc]);

  const builtPayload = useMemo(() => {
    if (presetMode === "pallet_sscc") {
      return sanitizedSscc ? `(00)${sanitizedSscc}` : "";
    }
    const parts: string[] = [];
    if (sanitizedGtin) parts.push(`(01)${sanitizedGtin}`);
    if (expiryYyMmDd) parts.push(`(17)${expiryYyMmDd}`);
    if (sanitizedBatch) parts.push(`(10)${sanitizedBatch}`);
    if (sanitizedSerial) parts.push(`(21)${sanitizedSerial}`);
    return parts.join("");
  }, [presetMode, sanitizedSscc, sanitizedGtin, expiryYyMmDd, sanitizedBatch, sanitizedSerial]);

  const validationWarnings = useMemo(() => {
    const warnings: string[] = [];
    if (presetMode === "pallet_sscc") {
      if (sanitizedSscc.length !== 18) {
        warnings.push("AI (00) SSCC requires exactly 18 digits.");
      } else if (!ssccValidation.valid) {
        warnings.push(`AI (00) check digit mismatch (expected ${ssccValidation.expectedDigit}).`);
      }
    } else {
      if (sanitizedGtin.length !== 14) {
        warnings.push("AI (01) GTIN-14 requires exactly 14 digits.");
      } else if (!gtinValidation.valid) {
        warnings.push(`AI (01) Modulo-10 check digit mismatch (expected ${gtinValidation.expectedDigit}).`);
      }
      if (expiryIso && !/^\d{6}$/.test(expiryYyMmDd)) {
        warnings.push("AI (17) Expiry Date must resolve to valid YYMMDD.");
      }
      if (!builtPayload) {
        warnings.push("Enter at least one GS1 Application Identifier field.");
      }
    }
    return warnings;
  }, [presetMode, sanitizedSscc, ssccValidation, sanitizedGtin, gtinValidation, expiryIso, expiryYyMmDd, builtPayload]);

  const handleFixCheckDigit = () => {
    if (presetMode === "pallet_sscc") {
      const padded = sanitizedSscc.slice(0, 17).padEnd(17, "0");
      setSscc18(`${padded}${computeGs1Mod10CheckDigit(padded)}`);
      showToast("Updated AI (00) SSCC-18 Modulo-10 check digit.");
      return;
    }
    const padded = sanitizedGtin.slice(0, 13).padEnd(13, "0");
    setGtin14(`${padded}${computeGs1Mod10CheckDigit(padded)}`);
    showToast("Updated AI (01) GTIN-14 Modulo-10 check digit.");
  };

  const handleSwitchPreset = (mode: Gs1PresetMode) => {
    setPresetMode(mode);
    if (mode === "pharma_track") {
      setBatchLot("RX26B");
      setSerialNumber("PH90012");
    } else if (mode === "supply_chain") {
      setBatchLot("LOT2026A");
      setSerialNumber("SN000101");
    }
  };

  const handleCopyPayload = async () => {
    if (!builtPayload) return;
    try {
      await navigator.clipboard.writeText(builtPayload);
      showToast("Copied GS1-128 AI string to clipboard.");
    } catch {
      showToast("Unable to copy GS1 string.");
    }
  };

  const inputClass = `w-full min-w-0 px-3 py-2.5 rounded-xl border text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] ${
    isDarkMode ? "bg-slate-950 border-slate-700 text-white placeholder-slate-500" : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
  }`;

  return (
    <section
      aria-label="GS1-128 Supply Chain Application Identifier Builder"
      className={`w-full max-w-full min-w-0 rounded-2xl border p-4 sm:p-5 space-y-4 ${
        isDarkMode ? "bg-slate-900/75 border-slate-800 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-500 uppercase tracking-wider">
            <PackageCheck className="w-3.5 h-3.5 shrink-0" />
            <span>GS1-128 Supply Chain &amp; Pharma AI Builder</span>
          </div>
          <h3 className={`text-sm sm:text-base font-extrabold mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Build Standards-Compliant Application Identifiers (FNC1)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {[
            { id: "supply_chain" as const, label: "Case / Logistics" },
            { id: "pharma_track" as const, label: "Pharma Track" },
            { id: "pallet_sscc" as const, label: "Pallet SSCC (00)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSwitchPreset(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                presetMode === tab.id
                  ? "bg-blue-600 text-white"
                  : isDarkMode
                    ? "bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800"
                    : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {presetMode === "pallet_sscc" ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="gs1-sscc18" className="text-[11px] font-bold uppercase tracking-wider">
              AI (00) SSCC-18 Logistic Pallet ID (18 digits)
            </label>
            <button
              type="button"
              onClick={handleFixCheckDigit}
              className="text-[11px] font-bold text-blue-500 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Wand2 className="w-3 h-3" />
              <span>Auto-Calculate Check Digit</span>
            </button>
          </div>
          <input
            id="gs1-sscc18"
            type="text"
            inputMode="numeric"
            value={sscc18}
            onChange={(e) => setSscc18(e.target.value.replace(/\D/g, "").slice(0, 18))}
            placeholder="000123456000000018"
            className={inputClass}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gs1-gtin14" className="text-[11px] font-bold uppercase tracking-wider">
                (01) GTIN-14 Trade Item
              </label>
              <button
                type="button"
                onClick={handleFixCheckDigit}
                className="text-[11px] font-bold text-blue-500 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Wand2 className="w-3 h-3" />
                <span>Fix Check Digit</span>
              </button>
            </div>
            <input
              id="gs1-gtin14"
              type="text"
              inputMode="numeric"
              value={gtin14}
              onChange={(e) => setGtin14(e.target.value.replace(/\D/g, "").slice(0, 14))}
              placeholder="14-digit GTIN (e.g. 00012345678905)"
              className={inputClass}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="gs1-expiry" className="block text-[11px] font-bold uppercase tracking-wider">
              (17) Expiry Date {expiryYyMmDd ? `• YYMMDD: ${expiryYyMmDd}` : ""}
            </label>
            <input
              id="gs1-expiry"
              type="date"
              value={expiryIso}
              onChange={(e) => setExpiryIso(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="gs1-batch" className="block text-[11px] font-bold uppercase tracking-wider">
              (10) Batch / Lot Number
            </label>
            <input
              id="gs1-batch"
              type="text"
              value={batchLot}
              onChange={(e) => setBatchLot(e.target.value.slice(0, 20))}
              placeholder="e.g. LOT2026A"
              className={inputClass}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="gs1-serial" className="block text-[11px] font-bold uppercase tracking-wider">
              (21) Serial Number
            </label>
            <input
              id="gs1-serial"
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value.slice(0, 20))}
              placeholder="e.g. SN000101"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* Encoded Payload Output + Validation Status */}
      <div className={`p-3 rounded-xl border space-y-2 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-white border-slate-200"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Generated GS1-128 Data String
          </span>
          {validationWarnings.length === 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>GS1 Modulo-10 Verified</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-500">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{validationWarnings[0]}</span>
            </span>
          )}
        </div>
        <div className="font-mono text-xs break-all select-all text-blue-500 font-bold">
          {builtPayload || "(empty)"}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => builtPayload && onApplyGs1Payload(builtPayload)}
          disabled={!builtPayload}
          className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>Apply to GS1-128 Barcode Preview</span>
        </button>

        <button
          type="button"
          onClick={handleCopyPayload}
          disabled={!builtPayload}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Copy className="w-3.5 h-3.5 shrink-0" />
          <span>Copy String</span>
        </button>
      </div>
    </section>
  );
};
