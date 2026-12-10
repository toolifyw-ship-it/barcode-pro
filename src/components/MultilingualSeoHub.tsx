// ============================================================================
// PROGRAMMATIC B2B USE-CASE SEO HUB
// ============================================================================
// Features:
// 1. Programmatic problem-specific B2B/logistics SEO pages with visible FAQ
//    sections synchronized 1:1 with SoftwareApplication + FAQPage JSON-LD.
// 2. Zero fake reviews/stats, authentic Sukanta Singha attribution, 360px+ safe.
// ============================================================================

import React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "../lib/siteConfig";

interface MultilingualSeoHubProps {
  currentPath: string;
  isDarkMode: boolean;
  onNavigate: (path: string) => void;
  onLaunchWithPreset: (targetPath: string, formatType?: string, sampleData?: string) => void;
}

interface UseCasePageData {
  badge: string;
  title: string;
  subtitle: string;
  targetPath: string;
  recommendedType: string;
  sampleData: string;
  ctaLabel: string;
  specs: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const PROGRAMMATIC_USE_CASES: Record<string, UseCasePageData> = {
  "/courier-logistics-barcode-labels": {
    badge: "Logistics & Courier Engineering Solution",
    title: "Courier & Freight Tracking Barcode Label Generator",
    subtitle: "Create high-contrast ISO/IEC 15417 Code 128 and Interleaved 2 of 5 (ITF-14) airbill and shipping carton labels calibrated for 203/300 DPI thermal printers.",
    targetPath: "/code128-generator",
    recommendedType: "CODE128",
    sampleData: "AWB-2026-994821",
    ctaLabel: "Open Courier Label Studio",
    specs: [
      "High-density Code 128 Subset B/C encoding for alphanumeric airwaybill (AWB) tracking numbers.",
      "Calibrated Quiet Zone padding and 0°/90°/180°/270° label rotation for Zebra/TSC thermal printers.",
      "Bulk sequence generator (Start-to-End) for parcel manifests with instant ZIP or A4 sheet export."
    ],
    faqs: [
      {
        question: "Which barcode symbology is best for courier tracking labels?",
        answer: "Code 128 is the global courier standard because it encodes alphanumeric airwaybill numbers compactly with mandatory Modulo-103 check digits."
      },
      {
        question: "What DPI should I select for thermal shipping labels?",
        answer: "Use 203 DPI or 300 DPI thermal calibration with at least 10x quiet-zone margin so hand-held and conveyor laser scanners read reliably."
      }
    ]
  },
  "/warehouse-inventory-audit-scanner": {
    badge: "Warehouse Operations & Offline Audit",
    title: "Warehouse Inventory Audit & Scanner-to-Excel Tool",
    subtitle: "Scan shelf bins, pallet labels, and retail SKUs continuously using your smartphone or webcam and export clean IST-timestamped CSV inventory sheets 100% offline.",
    targetPath: "/barcode-scanner",
    recommendedType: "CODE128",
    sampleData: "BIN-A4-SHELF-09",
    ctaLabel: "Launch Camera Audit Scanner",
    specs: [
      "Continuous camera decoding across 1D barcodes and 2D QR/DataMatrix with quantity tallying.",
      "Works 100% offline inside metal warehouses via PWA service worker cache and localStorage.",
      "Direct formula-safe CSV/Excel spreadsheet download with timestamps and bin location notes."
    ],
    faqs: [
      {
        question: "Can warehouse staff export scanned barcodes to Excel without installing an app?",
        answer: "Yes. Open the Camera Barcode Scanner on any phone browser, log scans continuously, and click Export CSV/Excel with zero third-party subscriptions."
      },
      {
        question: "Does the scanner work if warehouse Wi-Fi drops?",
        answer: "Yes. Barcoder Pro caches its UI and logs audit scans in browser localStorage for uninterrupted offline counting."
      }
    ]
  },
  "/amazon-fba-fnsku-label-maker": {
    badge: "E-Commerce Fulfillment Compliance",
    title: "Amazon FBA FNSKU & Code 128 Product Label Generator",
    subtitle: "Generate sharp ISO/IEC 15417 Code 128 FNSKU labels (X00... / B00...) and multi-column A4 self-adhesive sticker sheets ready for fulfillment center intake.",
    targetPath: "/code128-generator",
    recommendedType: "CODE128",
    sampleData: "X001ABCDEF",
    ctaLabel: "Generate FNSKU Barcode",
    specs: [
      "Supports standard 10-character alphanumeric FNSKU strings and merchant SKU identifiers.",
      "Preset A4 sticker grids (24-up, 30-up, 40-up, 65-up) plus 300 DPI vector SVG & PDF output.",
      "Real-time ISO pre-export validator confirms human-readable text and quiet-zone compliance."
    ],
    faqs: [
      {
        question: "What barcode type does Amazon FBA require for FNSKU labels?",
        answer: "Amazon FBA requires Code 128 (ISO/IEC 15417) printed with black bars on a pure white non-reflective background including human-readable text."
      },
      {
        question: "Can I print 30 or 65 FNSKU labels onto one A4 sheet?",
        answer: "Yes. Use the A4 Label Sticker Sheets layout mode or Bulk Batch Creator to print multi-column sheets at 100% Actual Size."
      }
    ]
  },
  "/gs1-supply-chain-labels": {
    badge: "GS1-128 & Pharma UDI Traceability",
    title: "GS1-128 Supply Chain, SSCC Pallet & Expiry Label Builder",
    subtitle: "Build FNC1-compliant Application Identifier labels combining (01) GTIN-14, (10) Batch/Lot, (17) Expiry Date, and (21) Serial Number with live Modulo-10 verification.",
    targetPath: "/gs1-barcode-generator",
    recommendedType: "GS1_128",
    sampleData: "(01)00012345678905(10)LOT2026A(17)271231(21)SN000101",
    ctaLabel: "Open GS1-128 AI Builder",
    specs: [
      "Interactive Application Identifier builder for (01) GTIN-14, (10) Lot, (17) YYMMDD Expiry, (21) Serial, and (00) SSCC-18.",
      "Automated GS1 Modulo-10 check-digit calculator prevents rejected retail distribution pallets.",
      "Rendered client-side via bwip-js gs1-128 FNC1 encoder with lossless vector & PNG download."
    ],
    faqs: [
      {
        question: "How are Expiry Dates formatted inside GS1-128 barcodes?",
        answer: "AI (17) always uses a 6-digit YYMMDD structure (for example, 271231 for December 31, 2027). Our GS1 Builder converts calendar dates automatically."
      },
      {
        question: "Does the GS1-128 builder verify GTIN-14 and SSCC-18 check digits?",
        answer: "Yes. Built-in Modulo-10 verification highlights mismatches and fixes the final check digit with a single click."
      }
    ]
  }
};

export function isMultilingualOrUseCasePath(path: string): boolean {
  const clean = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return Boolean(PROGRAMMATIC_USE_CASES[clean]);
}

export const MultilingualSeoHub: React.FC<MultilingualSeoHubProps> = ({
  currentPath,
  isDarkMode,
  onNavigate,
  onLaunchWithPreset,
}) => {
  const cleanPath = currentPath.length > 1 && currentPath.endsWith("/") ? currentPath.slice(0, -1) : currentPath;
  const useCase = PROGRAMMATIC_USE_CASES[cleanPath];

  const cardClass = `rounded-2xl border p-4 sm:p-6 min-w-0 max-w-full ${
    isDarkMode ? "bg-slate-900/70 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
  }`;

  if (!useCase) return null;

  return (
    <article className="w-full max-w-5xl mx-auto min-w-0 space-y-6 animate-fade">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-300 text-slate-700"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Main Studio</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
          <ShieldCheck className="w-4 h-4" />
          <span>Authored by {SITE_CONFIG.grievanceName}</span>
        </span>
      </div>

      <header className={cardClass}>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">
          <Layers className="w-4 h-4 shrink-0" />
          <span>{useCase.badge}</span>
        </div>
        <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          {useCase.title}
        </h1>
        <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
          {useCase.subtitle}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onLaunchWithPreset(useCase.targetPath, useCase.recommendedType, useCase.sampleData)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <span>{useCase.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/bulk-barcode-generator")}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
            }`}
          >
            Open Bulk Batch Creator
          </button>
        </div>
      </header>

      <section className={cardClass} aria-label="Technical Specifications">
        <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          Engineering Specifications
        </h2>
        <ul className="space-y-2.5 text-xs sm:text-sm">
          {useCase.specs.map((spec) => (
            <li key={spec} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={cardClass} aria-label="Frequently Asked Questions">
        <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          Technical FAQ
        </h2>
        <div className="space-y-3">
          {useCase.faqs.map((faq) => (
            <div key={faq.question} className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <h3 className="text-xs sm:text-sm font-bold">{faq.question}</h3>
              <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
};
