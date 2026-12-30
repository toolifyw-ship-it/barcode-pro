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

import { PROGRAMMATIC_USE_CASES } from "../lib/programmaticUseCases";
import { INDIAN_LANG_LIST, INDIAN_LANG_PAGES } from "../lib/indianLangSeoData";
export { PROGRAMMATIC_USE_CASES, INDIAN_LANG_PAGES };

export function isMultilingualOrUseCasePath(path: string): boolean {
  const clean = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return Boolean(PROGRAMMATIC_USE_CASES[clean] || INDIAN_LANG_PAGES[clean]);
}

export const MultilingualSeoHub: React.FC<MultilingualSeoHubProps> = ({
  currentPath,
  isDarkMode,
  onNavigate,
  onLaunchWithPreset,
}) => {
  const cleanPath = currentPath.length > 1 && currentPath.endsWith("/") ? currentPath.slice(0, -1) : currentPath;
  const langPage = INDIAN_LANG_PAGES[cleanPath];
  const useCase = PROGRAMMATIC_USE_CASES[cleanPath];

  const cardClass = `rounded-2xl border p-4 sm:p-6 min-w-0 max-w-full ${
    isDarkMode ? "bg-slate-900/70 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
  }`;

  if (langPage) {
    return (
      <article
        lang={langPage.hreflang}
        dir={langPage.dir}
        className="w-full max-w-5xl mx-auto min-w-0 space-y-6 animate-fade"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-300 text-slate-700"
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{langPage.backLabel}</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{SITE_CONFIG.grievanceName} • {langPage.englishName}</span>
          </span>
        </div>

        <header className={cardClass}>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">
            <Layers className="w-4 h-4 shrink-0" />
            <span>{langPage.badge}</span>
          </div>
          <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {langPage.title}
          </h1>
          <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            {langPage.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onLaunchWithPreset(langPage.targetPath, langPage.recommendedType, langPage.sampleData)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <span>{langPage.ctaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/bulk-barcode-generator")}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
              }`}
            >
              {langPage.bulkCtaLabel}
            </button>
          </div>
        </header>

        <section className={cardClass} aria-label={langPage.specsHeading}>
          <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {langPage.specsHeading}
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm">
            {langPage.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={cardClass} aria-label={langPage.faqHeading}>
          <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {langPage.faqHeading}
          </h2>
          <div className="space-y-3">
            {langPage.faqs.map((faq) => (
              <div key={faq.question} className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                <h3 className="text-xs sm:text-sm font-bold">{faq.question}</h3>
                <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <nav className={cardClass} dir="ltr" aria-label="Indian Language Editions">
          <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {langPage.languagesHeading}
          </h2>
          <div className="flex flex-wrap gap-2">
            <a
              href="/"
              onClick={(e) => { e.preventDefault(); onNavigate("/"); }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center transition-colors ${
                isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-blue-500" : "bg-slate-50 border-slate-300 text-slate-800 hover:border-blue-500"
              }`}
            >
              English (India)
            </a>
            {INDIAN_LANG_LIST.map((item) => (
              <a
                key={item.path}
                href={item.path}
                hrefLang={item.hreflang}
                onClick={(e) => { e.preventDefault(); onNavigate(item.path); }}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center transition-colors ${
                  item.path === langPage.path
                    ? "bg-blue-600 border-blue-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-blue-500"
                      : "bg-slate-50 border-slate-300 text-slate-800 hover:border-blue-500"
                }`}
              >
                {item.nativeName}
              </a>
            ))}
          </div>
        </nav>
      </article>
    );
  }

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
