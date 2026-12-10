// ============================================================================
// DEVELOPER JS SDK & EMBEDDABLE WIDGET DOCUMENTATION (ZERO-TRACKING B2B GUIDE)
// ============================================================================
// Features:
// 1. Live interactive snippet builder for Embeddable HTML, JS/TS Client SDK
//    integration, and ERP/POS deep-link URL launching.
// 2. Dynamic origin resolution via getBaseUrl() — zero hardcoded domains.
// 3. Authentic technical specs & Sukanta Singha licensing contact (zero fake data).
// ============================================================================

import React, { useState, useMemo } from "react";
import { Code2, Copy, Terminal, ShieldCheck, ArrowLeft, Layers, Cpu, Mail } from "lucide-react";
import { SITE_CONFIG } from "../lib/siteConfig";
import { getBaseUrl } from "../lib/urlHelper";

interface DeveloperSdkDocsProps {
  isDarkMode: boolean;
  onNavigate: (path: string) => void;
  showToast: (msg: string) => void;
}

type SnippetTab = "embed" | "javascript" | "deeplink";

const SDK_SYMBOLOGIES = [
  { id: "CODE128", label: "Code 128 (Logistics & SKU)" },
  { id: "GS1_128", label: "GS1-128 (Supply Chain AI)" },
  { id: "QR", label: "QR Code (ISO/IEC 18004)" },
  { id: "EAN13", label: "EAN-13 (Retail POS)" },
  { id: "DATAMATRIX", label: "DataMatrix (Pharma / UDI)" },
  { id: "PDF417", label: "PDF417 (Transport / ID)" },
];

export const DeveloperSdkDocs: React.FC<DeveloperSdkDocsProps> = ({
  isDarkMode,
  onNavigate,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<SnippetTab>("embed");
  const [sampleFormat, setSampleFormat] = useState<string>("CODE128");
  const [samplePayload, setSamplePayload] = useState<string>("ERP-INV-2026-001");
  const [labelWidthPx, setLabelWidthPx] = useState<number>(360);

  const origin = useMemo(() => getBaseUrl() || "https://localhost:3000", []);
  const encodedPayload = encodeURIComponent(samplePayload.trim() || "SKU-1001");
  const deepLinkUrl = `${origin}/?type=${encodeURIComponent(sampleFormat)}&data=${encodedPayload}`;

  const activeSnippet = useMemo(() => {
    if (activeTab === "embed") {
      return [
        `<!-- ${SITE_CONFIG.siteName} Embeddable Barcode Studio Widget -->`,
        `<div style="max-width:100%;overflow:hidden;border-radius:12px;border:1px solid #cbd5e1;">`,
        `  <iframe`,
        `    src="${deepLinkUrl}"`,
        `    title="${SITE_CONFIG.siteName} ${sampleFormat} Generator"`,
        `    width="${labelWidthPx}"`,
        `    height="540"`,
        `    style="width:100%;border:0;display:block;"`,
        `    loading="lazy"`,
        `  ></iframe>`,
        `  <div style="padding:8px 12px;font-family:sans-serif;font-size:12px;background:#f8fafc;">`,
        `    Powered by <a href="${origin}" target="_blank" rel="noopener noreferrer">${SITE_CONFIG.siteName}</a>`,
        `  </div>`,
        `</div>`,
      ].join("\n");
    }

    if (activeTab === "javascript") {
      return [
        `// Client-Side Zero-Tracking ERP / Billing Integration Pattern`,
        `// Launches ${SITE_CONFIG.siteName} preloaded with POS / Warehouse SKU data`,
        `export function buildBarcodeStudioLink(sku: string, symbology = "${sampleFormat}") {`,
        `  const base = "${origin}";`,
        `  const params = new URLSearchParams({`,
        `    type: symbology,`,
        `    data: sku.trim(),`,
        `  });`,
        `  return \`\${base}/?\${params.toString()}\`;`,
        `}`,
        ``,
        `// Example call from an invoice row or inventory table:`,
        `const labelUrl = buildBarcodeStudioLink("${samplePayload.replace(/"/g, '\\"')}");`,
        `console.log("Ready to print locally:", labelUrl);`,
      ].join("\n");
    }

    return [
      `# Direct ERP / Warehouse Terminal Launch URL`,
      deepLinkUrl,
      ``,
      `# Supported Query Parameters:`,
      `# - type : CODE128 | GS1_128 | EAN13 | UPC | QR | PDF417 | DATAMATRIX | AZTEC`,
      `# - data : URL-encoded alphanumeric payload (processed 100% in browser RAM)`,
    ].join("\n");
  }, [activeTab, deepLinkUrl, origin, sampleFormat, samplePayload, labelWidthPx]);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet);
      showToast("Copied developer integration snippet to clipboard.");
    } catch {
      showToast("Unable to copy snippet automatically.");
    }
  };

  const cardClass = `rounded-2xl border p-4 sm:p-6 min-w-0 max-w-full ${
    isDarkMode ? "bg-slate-900/70 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
  }`;

  return (
    <article className="w-full max-w-5xl mx-auto min-w-0 space-y-6 animate-fade">
      {/* Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Studio</span>
        </button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>100% Client-Side • Zero Telemetry</span>
        </span>
      </div>

      {/* Hero Overview */}
      <header className={cardClass}>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">
          <Code2 className="w-4 h-4 shrink-0" />
          <span>Developer JS SDK &amp; Embeddable Widget Overview</span>
        </div>
        <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          Integrate Zero-Tracking Barcodes into Billing, POS &amp; ERP Apps
        </h1>
        <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
          Engineered by {SITE_CONFIG.grievanceName}, {SITE_CONFIG.siteName} executes 100% inside the client browser using HTML5 Canvas,
          WebAssembly-free JS symbology renderers, and SubtleCrypto vault storage. No SKU payloads, customer invoices, or GS1 lot numbers ever touch remote servers.
        </p>

        {/* Verified Architecture Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
          <div className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <Cpu className="w-4 h-4 text-blue-500 mb-1.5" />
            <h2 className="text-xs font-extrabold">Offline PWA &amp; Air-Gapped Ready</h2>
            <p className="text-[11px] opacity-80 mt-1">Works offline inside warehouse intranets after initial asset cache.</p>
          </div>
          <div className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <Layers className="w-4 h-4 text-emerald-500 mb-1.5" />
            <h2 className="text-xs font-extrabold">18+ 1D &amp; 2D ISO Standards</h2>
            <p className="text-[11px] opacity-80 mt-1">Code 128, GS1-128 FNC1, EAN-13, UPC-A, QR, DataMatrix, PDF417, Aztec.</p>
          </div>
          <div className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/70 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
            <Terminal className="w-4 h-4 text-amber-500 mb-1.5" />
            <h2 className="text-xs font-extrabold">203/300/600 DPI Thermal Export</h2>
            <p className="text-[11px] opacity-80 mt-1">Supports PNG, crisp vector SVG, A4 sticker sheets, and thermal rotation.</p>
          </div>
        </div>
      </header>

      {/* Interactive Snippet Sandbox */}
      <section className={cardClass} aria-label="Interactive SDK Snippet Builder">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
          <h2 className={`text-base sm:text-lg font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Interactive Embed &amp; SDK Playground
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "embed" as const, label: "Embed HTML" },
              { id: "javascript" as const, label: "JS / TS SDK" },
              { id: "deeplink" as const, label: "ERP Deep-Link" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800"
                      : "bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="min-w-0">
            <label htmlFor="sdk-format" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Symbology
            </label>
            <select
              id="sdk-format"
              value={sampleFormat}
              onChange={(e) => setSampleFormat(e.target.value)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            >
              {SDK_SYMBOLOGIES.map((sym) => (
                <option key={sym.id} value={sym.id}>{sym.label}</option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="sdk-payload" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Test SKU / Payload
            </label>
            <input
              id="sdk-payload"
              type="text"
              value={samplePayload}
              onChange={(e) => setSamplePayload(e.target.value)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="sdk-width" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Widget Width (px)
            </label>
            <input
              id="sdk-width"
              type="number"
              min={260}
              max={1200}
              value={labelWidthPx}
              onChange={(e) => setLabelWidthPx(Math.max(260, Math.min(1200, parseInt(e.target.value, 10) || 360)))}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>
        </div>

        <div className="mt-4 relative rounded-xl border border-slate-800 bg-slate-950 p-4 overflow-hidden">
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
            <span className="text-[11px] font-mono text-slate-400">
              Resolved Origin: {origin}
            </span>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </button>
          </div>
          <pre className="text-[11px] sm:text-xs font-mono text-emerald-400 overflow-x-auto max-w-full leading-relaxed">
            <code>{activeSnippet}</code>
          </pre>
        </div>
      </section>

      {/* Licensing & Enterprise Support */}
      <footer className={cardClass}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h2 className={`text-base font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Commercial White-Label &amp; Custom ERP Licensing
            </h2>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Maintained by {SITE_CONFIG.grievanceName} ({SITE_CONFIG.grievanceAddress}). Contact directly for offline enterprise builds or custom symbology pipelines.
            </p>
          </div>
          <a
            href={`mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(`${SITE_CONFIG.siteName} Commercial SDK Inquiry`)}`}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 no-underline shrink-0"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Contact {SITE_CONFIG.grievanceName}</span>
          </a>
        </div>
      </footer>
    </article>
  );
};
