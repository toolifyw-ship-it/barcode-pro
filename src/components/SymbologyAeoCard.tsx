import React, { useState } from "react";
import { getBaseUrl, getDynamicUrl } from "../lib/urlHelper";
import { getSymbologySeoSpec } from "../lib/symbologySeoSpecs";

export interface SymbologyAeoCardProps {
  currentPath: string;
  currentType: string;
  currentData: string;
  isDarkMode: boolean;
  navigate: (path: string) => void;
  showToast: (msg: string) => void;
}

export const SymbologyAeoCard: React.FC<SymbologyAeoCardProps> = ({
  currentPath,
  currentType,
  currentData,
  isDarkMode,
  navigate,
  showToast
}) => {
  const [copiedMode, setCopiedMode] = useState<"url" | "excel" | null>(null);

  const normalizedPath =
    currentPath.length > 1 && currentPath.endsWith("/")
      ? currentPath.slice(0, -1)
      : currentPath || "/";

  // On root "/", reflect whichever barcode format the user has actively selected in the studio
  const spec =
    normalizedPath === "/"
      ? getSymbologySeoSpec("/", currentType) || getSymbologySeoSpec("/")
      : getSymbologySeoSpec(normalizedPath, currentType);

  if (!spec) return null;

  const cleanSample = (currentData || spec.sampleData || "SKU-1001").trim().slice(0, 80);
  const deepLinkUrl = getDynamicUrl(
    `/?type=${encodeURIComponent(currentType || spec.formatId)}&data=${encodeURIComponent(cleanSample)}`
  );
  const baseOrigin = getBaseUrl();
  const sheetBase = baseOrigin ? `${baseOrigin}/` : "/";
  const excelFormula = `=HYPERLINK("${sheetBase}?type=${encodeURIComponent(
    currentType || spec.formatId
  )}&data="&ENCODEURL(A2), "Open ${spec.shortName} Barcode")`;

  const handleCopy = async (text: string, mode: "url" | "excel") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      showToast(
        mode === "excel"
          ? "📊 Copied Google Sheets / Excel barcode formula!"
          : "🔗 Copied direct shareable barcode deep-link!"
      );
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      showToast("⚠️ Clipboard access unavailable in this browser context.");
    }
  };

  return (
    <section
      aria-labelledby="symbology-spec-heading"
      className={`mt-8 p-5 sm:p-6 border rounded-2xl transition-colors duration-300 min-w-0 max-w-full overflow-hidden ${
        isDarkMode
          ? "bg-slate-900/50 border-slate-800 text-slate-200"
          : "bg-white border-slate-200 text-slate-800 shadow-sm"
      }`}
    >
      {/* Header + ISO Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="min-w-0">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-500 block">
            ISO / GS1 Technical Specification &amp; Quick Answer
          </span>
          <h2
            id="symbology-spec-heading"
            className={`text-lg sm:text-xl font-extrabold mt-0.5 ${
              isDarkMode ? "text-slate-100" : "text-slate-900"
            }`}
          >
            {spec.shortName} Technical Reference &amp; Print Guide
          </h2>
        </div>
        <span
          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
            isDarkMode
              ? "bg-blue-500/10 border-blue-500/30 text-blue-300"
              : "bg-blue-50 border-blue-200 text-blue-700"
          }`}
        >
          {spec.isoStandard}
        </span>
      </div>

      {/* Position-0 AEO / Voice Speakable TL;DR Box */}
      <div
        className={`aeo-tldr-box p-4 rounded-xl border-l-4 border-blue-500 text-xs sm:text-sm leading-relaxed mb-5 ${
          isDarkMode
            ? "bg-slate-950/70 text-slate-300"
            : "bg-blue-50/60 text-slate-700"
        }`}
      >
        <strong className={isDarkMode ? "text-white" : "text-slate-900"}>
          Quick Summary:{" "}
        </strong>
        {spec.tldrSummary}
      </div>

      {/* 4-Column Responsive Technical Specification Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 min-w-0">
        <div
          className={`p-3.5 rounded-xl border min-w-0 ${
            isDarkMode ? "bg-slate-950/50 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
        >
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-500">
            Character Capacity
          </p>
          <p className="text-xs font-semibold mt-1 break-words">{spec.characterSet}</p>
        </div>

        <div
          className={`p-3.5 rounded-xl border min-w-0 ${
            isDarkMode ? "bg-slate-950/50 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
        >
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500">
            Checksum Verification
          </p>
          <p className="text-xs font-semibold mt-1 break-words">{spec.checkDigitRule}</p>
        </div>

        <div
          className={`p-3.5 rounded-xl border min-w-0 ${
            isDarkMode ? "bg-slate-950/50 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
        >
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500">
            Recommended Print DPI
          </p>
          <p className="text-xs font-semibold mt-1 break-words">{spec.recommendedDpi}</p>
        </div>

        <div
          className={`p-3.5 rounded-xl border min-w-0 ${
            isDarkMode ? "bg-slate-950/50 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
        >
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-500">
            Primary Industry Use
          </p>
          <p className="text-xs font-semibold mt-1 break-words">{spec.primaryUseCase}</p>
        </div>
      </div>

      {/* Agentic & ERP / Google Sheets Deep-Link Automation Bar (Dynamic Domain Safe) */}
      <div
        className={`p-4 rounded-xl border mb-6 min-w-0 ${
          isDarkMode
            ? "bg-slate-950/70 border-slate-800"
            : "bg-slate-50 border-slate-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
              ⚡ ERP, Google Sheets &amp; AI Agent Deep-Link Automation
            </h3>
            <p
              className={`text-[11px] mt-1 leading-relaxed ${
                isDarkMode ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Bookmark or embed dynamic SKU links directly in Excel, Google Sheets, or warehouse ERP tables—automatically adapts to your active domain:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(deepLinkUrl, "url")}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer transition-all active:scale-95 whitespace-nowrap"
            >
              {copiedMode === "url" ? "✓ Copied Deep-Link" : "🔗 Copy Direct URL"}
            </button>
            <button
              type="button"
              onClick={() => handleCopy(excelFormula, "excel")}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                isDarkMode
                  ? "bg-slate-900 border-slate-700 text-emerald-400 hover:border-emerald-500/50"
                  : "bg-white border-slate-300 text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              {copiedMode === "excel" ? "✓ Copied Formula" : "📊 Copy Sheets Formula"}
            </button>
          </div>
        </div>
        <div
          className={`mt-2.5 px-3 py-2 rounded-lg font-mono text-[11px] overflow-x-auto whitespace-nowrap border ${
            isDarkMode
              ? "bg-slate-900/90 border-slate-800 text-blue-300"
              : "bg-white border-slate-200 text-blue-700"
          }`}
        >
          {deepLinkUrl}
        </div>
      </div>

      {/* Format-Specific Frequently Asked Questions (1:1 Match with FAQPage JSON-LD) */}
      <div className="mb-5">
        <h3
          className={`text-sm font-extrabold mb-3 ${
            isDarkMode ? "text-slate-100" : "text-slate-900"
          }`}
        >
          {spec.shortName} Frequently Asked Engineering Questions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
          {spec.faqs.map((faq, idx) => (
            <article
              key={idx}
              className={`p-4 rounded-xl border min-w-0 flex flex-col justify-between ${
                isDarkMode
                  ? "bg-slate-950/50 border-slate-800"
                  : "bg-slate-50/80 border-slate-200"
              }`}
            >
              <div>
                <h4
                  className={`text-xs font-bold leading-snug mb-2 ${
                    isDarkMode ? "text-slate-100" : "text-slate-900"
                  }`}
                >
                  {faq.question}
                </h4>
                <p
                  className={`text-xs leading-relaxed ${
                    isDarkMode ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {faq.answer}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Contextual Hub-and-Spoke Internal Links */}
      <div className="pt-4 border-t border-slate-800/40 flex flex-wrap items-center gap-2">
        <span
          className={`text-[11px] font-bold mr-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-600"
          }`}
        >
          Related Standards &amp; Guides:
        </span>
        {spec.relatedLinks.map((link) => (
          <a
            key={link.path}
            href={link.path}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                e.preventDefault();
                navigate(link.path);
              }
            }}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border no-underline transition-colors ${
              isDarkMode
                ? "bg-slate-950/70 border-slate-800 text-blue-400 hover:border-blue-500/50 hover:text-blue-300"
                : "bg-slate-100 border-slate-200 text-blue-700 hover:bg-blue-50"
            }`}
          >
            {link.label} →
          </a>
        ))}
      </div>
    </section>
  );
};

export default SymbologyAeoCard;
