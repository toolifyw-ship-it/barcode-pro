// ============================================================================
// LIVE ISO / GS1 DATA VALIDATOR & DYNAMIC EMBED ATTRIBUTION ENGINE
// ============================================================================
// Features:
// 1. Pre-export ISO/GS1 syntax, length, and Modulo-10 check-digit verification
//    with 1-click check-digit repair across EAN-13, EAN-8, UPC-A, ITF-14 & GS1.
// 2. Dynamic Embed HTML Code attribution generator using window.location.origin
//    (via getBaseUrl/getDynamicUrl) — zero hardcoded domains, XSS-escaped output.
// ============================================================================

import React, { useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck, Wand2, Code, Copy, ChevronDown, ChevronUp } from "lucide-react";
import { computeGs1Mod10CheckDigit } from "./Gs1SupplyChainBuilder";
import { escapeHtml, sanitizeBarcodeInput } from "../lib/sanitizer";
import { getBaseUrl, getDynamicUrl } from "../lib/urlHelper";
import { SITE_CONFIG } from "../lib/siteConfig";

interface IsoDataValidatorBoxProps {
  isDarkMode: boolean;
  barcodeType: string;
  data: string;
  currentPath: string;
  onApplyFixedData: (fixedValue: string) => void;
  showToast: (msg: string) => void;
}

interface ValidationReport {
  status: "valid" | "warning" | "error";
  standardLabel: string;
  message: string;
  suggestedFix?: string;
}

function validateSymbologyPayload(rawData: string, barcodeType: string): ValidationReport {
  const value = rawData.trim();
  const fmt = barcodeType.toUpperCase();

  if (!value) {
    return {
      status: "error",
      standardLabel: fmt,
      message: "Barcode payload cannot be empty before exporting.",
    };
  }

  const securityCheck = sanitizeBarcodeInput(value, fmt);
  if (!securityCheck.isSafe) {
    return {
      status: "error",
      standardLabel: "Security Policy",
      message: securityCheck.threatDetected || "Unsafe payload pattern detected.",
    };
  }

  if (fmt === "EAN13") {
    const digits = value.replace(/\D/g, "");
    if (digits.length !== value.length || (digits.length !== 12 && digits.length !== 13)) {
      return {
        status: "error",
        standardLabel: "ISO/IEC 15420 (EAN-13)",
        message: "EAN-13 requires 12 data digits (plus 1 auto/manual Modulo-10 check digit).",
      };
    }
    const body = digits.slice(0, 12);
    const expected = computeGs1Mod10CheckDigit(body);
    if (digits.length === 12) {
      return {
        status: "warning",
        standardLabel: "ISO/IEC 15420 (EAN-13)",
        message: `12 digits entered. Expected 13th GS1 check digit is ${expected}.`,
        suggestedFix: `${body}${expected}`,
      };
    }
    if (digits[12] !== expected) {
      return {
        status: "error",
        standardLabel: "ISO/IEC 15420 (EAN-13)",
        message: `Check digit mismatch at position 13 (got ${digits[12]}, expected ${expected}).`,
        suggestedFix: `${body}${expected}`,
      };
    }
    return { status: "valid", standardLabel: "ISO/IEC 15420 (EAN-13)", message: "Valid 13-digit EAN-13 & GS1 Modulo-10 check digit." };
  }

  if (fmt === "EAN8") {
    const digits = value.replace(/\D/g, "");
    if (digits.length !== value.length || (digits.length !== 7 && digits.length !== 8)) {
      return { status: "error", standardLabel: "ISO/IEC 15420 (EAN-8)", message: "EAN-8 requires 7 or 8 numeric digits." };
    }
    const body = digits.slice(0, 7);
    const expected = computeGs1Mod10CheckDigit(body);
    if (digits.length === 7 || digits[7] !== expected) {
      return {
        status: digits.length === 7 ? "warning" : "error",
        standardLabel: "ISO/IEC 15420 (EAN-8)",
        message: `Expected 8th GS1 check digit is ${expected}.`,
        suggestedFix: `${body}${expected}`,
      };
    }
    return { status: "valid", standardLabel: "ISO/IEC 15420 (EAN-8)", message: "Valid 8-digit EAN-8 Modulo-10 structure." };
  }

  if (fmt === "UPC" || fmt === "UPCA") {
    const digits = value.replace(/\D/g, "");
    if (digits.length !== value.length || (digits.length !== 11 && digits.length !== 12)) {
      return { status: "error", standardLabel: "GS1 UPC-A", message: "UPC-A requires 11 or 12 numeric digits." };
    }
    const body = digits.slice(0, 11);
    const expected = computeGs1Mod10CheckDigit(body);
    if (digits.length === 11 || digits[11] !== expected) {
      return {
        status: digits.length === 11 ? "warning" : "error",
        standardLabel: "GS1 UPC-A",
        message: `Expected 12th UPC-A check digit is ${expected}.`,
        suggestedFix: `${body}${expected}`,
      };
    }
    return { status: "valid", standardLabel: "GS1 UPC-A", message: "Valid 12-digit UPC-A Modulo-10 structure." };
  }

  if (fmt === "ITF") {
    const digits = value.replace(/\D/g, "");
    if (digits.length !== value.length || digits.length < 2 || digits.length % 2 !== 0) {
      return { status: "error", standardLabel: "ISO/IEC 16390 (ITF)", message: "Interleaved 2 of 5 requires an even number of digits." };
    }
    if (digits.length === 14) {
      const expected = computeGs1Mod10CheckDigit(digits.slice(0, 13));
      if (digits[13] !== expected) {
        return {
          status: "error",
          standardLabel: "GS1 ITF-14",
          message: `ITF-14 check digit mismatch (expected ${expected}).`,
          suggestedFix: `${digits.slice(0, 13)}${expected}`,
        };
      }
    }
    return { status: "valid", standardLabel: "ISO/IEC 16390 (ITF)", message: `Valid even-length numeric payload (${digits.length} digits).` };
  }

  if (fmt === "GS1_128") {
    if (!/\(\d{2,4}\)/.test(value)) {
      return { status: "warning", standardLabel: "GS1-128 (FNC1)", message: "Wrap Application Identifiers in parentheses, e.g. (01)00012345678905." };
    }
    const gtinMatch = value.match(/\(01\)(\d{14})/);
    if (gtinMatch) {
      const expected = computeGs1Mod10CheckDigit(gtinMatch[1].slice(0, 13));
      if (gtinMatch[1][13] !== expected) {
        return {
          status: "error",
          standardLabel: "GS1-128 AI (01)",
          message: `GTIN-14 check digit mismatch (expected ${expected}).`,
          suggestedFix: value.replace(/\(01\)\d{14}/, `(01)${gtinMatch[1].slice(0, 13)}${expected}`),
        };
      }
    }
    return { status: "valid", standardLabel: "GS1-128 (FNC1)", message: "Valid GS1-128 AI syntax ready for logistics & thermal export." };
  }

  if (fmt === "CODE39" || fmt === "CODE93") {
    if (/[^0-9A-Z\-. $/+%]/.test(value.toUpperCase())) {
      return { status: "error", standardLabel: `ISO/IEC 16388 (${fmt})`, message: "Contains characters outside 0-9, A-Z, space, and - . $ / + %." };
    }
    return { status: "valid", standardLabel: `ISO/IEC 16388 (${fmt})`, message: `Compliant ${fmt} character set (${value.length} chars).` };
  }

  if (fmt === "QR") {
    if (value.length > 1800) {
      return { status: "warning", standardLabel: "ISO/IEC 18004 (QR)", message: "High byte density: use High scale (3x+) for reliable mobile camera scanning." };
    }
    return { status: "valid", standardLabel: "ISO/IEC 18004 (QR)", message: `Valid 2D QR payload (${value.length} characters).` };
  }

  return {
    status: "valid",
    standardLabel: fmt,
    message: securityCheck.isValidForFormat
      ? `Payload meets ${fmt} encoding requirements (${value.length} chars).`
      : securityCheck.errorMessage || `Payload adjusted for ${fmt} compatibility.`,
  };
}

export const IsoDataValidatorBox: React.FC<IsoDataValidatorBoxProps> = ({
  isDarkMode,
  barcodeType,
  data,
  currentPath,
  onApplyFixedData,
  showToast,
}) => {
  const [embedOpen, setEmbedOpen] = useState<boolean>(false);

  const report = useMemo(() => validateSymbologyPayload(data, barcodeType), [data, barcodeType]);

  const dynamicOrigin = useMemo(() => {
    const winOrigin = typeof window !== "undefined" ? window.location.origin : "";
    return winOrigin || getBaseUrl() || "";
  }, []);

  const toolUrl = useMemo(() => getDynamicUrl(currentPath || "/"), [currentPath]);

  const attributionHtml = useMemo(() => {
    const safeToolUrl = escapeHtml(toolUrl);
    const safeOrigin = escapeHtml(dynamicOrigin || "/");
    const safeFormat = escapeHtml(barcodeType);
    const safeData = escapeHtml(data.trim().slice(0, 64));
    const deepUrl = escapeHtml(`${dynamicOrigin}/?type=${encodeURIComponent(barcodeType)}&data=${encodeURIComponent(data.trim())}`);

    return [
      `<figure style="display:inline-block;padding:12px;border:1px solid #cbd5e1;border-radius:10px;text-align:center;font-family:sans-serif;background:#ffffff;">`,
      `  <a href="${deepUrl}" target="_blank" rel="noopener noreferrer" style="color:#0f172a;font-weight:700;text-decoration:none;font-size:13px;">`,
      `    ${safeFormat}: ${safeData || "Barcode Label"}`,
      `  </a>`,
      `  <figcaption style="margin-top:6px;font-size:11px;color:#475569;">`,
      `    Generated via <a href="${safeToolUrl || safeOrigin}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;">${escapeHtml(SITE_CONFIG.siteName)}</a>`,
      `  </figcaption>`,
      `</figure>`,
    ].join("\n");
  }, [toolUrl, dynamicOrigin, barcodeType, data]);

  const handleCopyEmbedHtml = async () => {
    try {
      await navigator.clipboard.writeText(attributionHtml);
      showToast("Copied dynamic HTML attribution snippet to clipboard.");
    } catch {
      showToast("Unable to copy HTML snippet.");
    }
  };

  const statusTone =
    report.status === "valid"
      ? isDarkMode
        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
        : "bg-emerald-50 border-emerald-300 text-emerald-900"
      : report.status === "warning"
        ? isDarkMode
          ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
          : "bg-amber-50 border-amber-300 text-amber-900"
        : isDarkMode
          ? "bg-rose-500/10 border-rose-500/40 text-rose-300"
          : "bg-rose-50 border-rose-300 text-rose-900";

  return (
    <section
      aria-label="Live ISO GS1 Data Validator and Embed HTML Box"
      className="w-full max-w-full min-w-0 mt-4 space-y-3"
    >
      {/* Live Pre-Export ISO/GS1 Validator Alert */}
      <div role="status" className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${statusTone}`}>
        <div className="flex items-start gap-2.5 min-w-0">
          {report.status === "valid" ? (
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
          ) : (
            <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${report.status === "warning" ? "text-amber-500" : "text-rose-500"}`} />
          )}
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">
              Live ISO/GS1 Pre-Export Check • {report.standardLabel}
            </div>
            <p className="text-xs font-semibold mt-0.5 break-words">{report.message}</p>
          </div>
        </div>

        {report.suggestedFix && (
          <button
            type="button"
            onClick={() => {
              onApplyFixedData(report.suggestedFix!);
              showToast(`Fixed ${barcodeType} Modulo-10 check digit: ${report.suggestedFix}`);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Fix Check Digit</span>
          </button>
        )}
      </div>

      {/* Dynamic Automated Backlink / Embed HTML Attribution Box */}
      <div className={`rounded-xl border overflow-hidden ${isDarkMode ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
        <button
          type="button"
          onClick={() => setEmbedOpen((prev) => !prev)}
          className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Code className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="truncate">Embed HTML Attribution Code (Dynamic Domain)</span>
          </span>
          {embedOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
        </button>

        {embedOpen && (
          <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400 truncate">
                Origin: {dynamicOrigin || "relative"}
              </span>
              <button
                type="button"
                onClick={handleCopyEmbedHtml}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Embed HTML</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-slate-950 text-emerald-400 text-[11px] font-mono overflow-x-auto max-w-full">
              <code>{attributionHtml}</code>
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
