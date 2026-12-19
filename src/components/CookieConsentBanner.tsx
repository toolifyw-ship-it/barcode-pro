import React, { useState, useEffect } from "react";
import { Cookie, X, ShieldCheck, SlidersHorizontal } from "lucide-react";

interface CookieConsentBannerProps {
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = "cookie_consent_accepted";
const CONSENT_PREFS_KEY = "cookie_consent_preferences";
const CONSENT_SESSION_DISMISS_KEY = "cookie_banner_dismissed_session";

function loadStoredPreferences(): CookiePreferences {
  try {
    const raw = localStorage.getItem(CONSENT_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      return {
        essential: true,
        analytics: Boolean(parsed.analytics),
        marketing: Boolean(parsed.marketing),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {}
  return {
    essential: true,
    analytics: false,
    marketing: false,
    updatedAt: "",
  };
}

/**
 * Compact Enterprise Cookie Consent & Privacy Dock
 * Non-intrusive bottom dock across mobile, tablet, laptop & desktop with clear X close control
 * and expandable Essential / Analytics / Marketing toggles under GDPR / CCPA / India DPDP Act 2023.
 */
export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [prefs, setPrefs] = useState<CookiePreferences>(() => loadStoredPreferences());

  useEffect(() => {
    try {
      const consent = localStorage.getItem(CONSENT_STORAGE_KEY);
      const dismissedThisSession = sessionStorage.getItem(CONSENT_SESSION_DISMISS_KEY) === "1";
      if (consent !== "true" && !dismissedThisSession) {
        const timer = setTimeout(() => setIsVisible(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!isVisible && !showStatusModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowStatusModal(false);
        setIsVisible(false);
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, showStatusModal]);

  const persistConsent = (nextAnalytics: boolean, nextMarketing: boolean) => {
    const updated: CookiePreferences = {
      essential: true,
      analytics: nextAnalytics,
      marketing: nextMarketing,
      updatedAt: new Date().toISOString(),
    };
    setPrefs(updated);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, "true");
      localStorage.setItem("cookie_consent_timestamp", updated.updatedAt);
      localStorage.setItem(CONSENT_PREFS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("barcoder:consent-updated", { detail: updated }));
    } catch (e) {
      console.warn("Storage not available:", e);
    }
    setIsExpanded(false);
    setIsVisible(false);
  };

  const handleAcceptAll = () => persistConsent(true, true);
  const handleRejectOptional = () => persistConsent(false, false);
  const handleSavePreferences = () => persistConsent(prefs.analytics, prefs.marketing);

  const handleClose = () => {
    try {
      sessionStorage.setItem(CONSENT_SESSION_DISMISS_KEY, "1");
    } catch {}
    setIsExpanded(false);
    setIsVisible(false);
  };

  const handleReopen = () => {
    setPrefs(loadStoredPreferences());
    setIsExpanded(false);
    setIsVisible(true);
  };

  return (
    <>
      {isVisible && (
        <aside
          data-cookie-dock="true"
          className="fixed bottom-2 left-2 right-2 sm:bottom-4 sm:left-auto sm:right-4 sm:w-[390px] md:w-[410px] z-[9990] animate-fade max-w-[calc(100vw-16px)] box-border transition-transform duration-200"
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
        >
          <div className="bg-[#141721]/95 border border-slate-700/80 rounded-2xl p-2.5 sm:p-3.5 shadow-2xl backdrop-blur-xl text-slate-100 relative max-h-[60vh] overflow-y-auto">
            {/* Compact Header with Crisp X Close Button */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-orange-500/20 text-orange-500 shrink-0">
                  <Cookie className="w-3 h-3 text-orange-500" />
                </span>
                <h2
                  id="cookie-consent-title"
                  className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white select-none m-0 truncate"
                >
                  Cookie &amp; Privacy
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="relative after:content-[''] after:absolute after:-inset-2 w-6 h-6 min-w-[24px] min-h-[24px] flex items-center justify-center text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 transition-colors rounded-lg cursor-pointer shrink-0"
                aria-label="Close cookie consent dialog"
                title="Close"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <p
              id="cookie-consent-desc"
              className="text-[10px] sm:text-[11px] leading-snug text-slate-300/90 mb-2 font-normal"
            >
              100% local processing (GDPR &amp; DPDP 2023).{" "}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-orange-400 hover:text-orange-300 underline decoration-orange-500/70 underline-offset-2 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline"
              >
                Privacy
              </button>{" "}
              &amp;{" "}
              <button
                type="button"
                onClick={onOpenTerms}
                className="text-orange-400 hover:text-orange-300 underline decoration-orange-500/70 underline-offset-2 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline"
              >
                Terms
              </button>
              .
            </p>

            {/* Expandable Granular Cookie Preference Toggles */}
            {isExpanded && (
              <div className="space-y-1.5 mb-2 bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-white leading-tight">Essential Storage</div>
                    <div className="text-[10px] text-slate-400 leading-tight">Theme, Saved Vault &amp; offline PWA cache</div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px] font-extrabold uppercase shrink-0">
                    Always On
                  </span>
                </div>

                <label className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800 cursor-pointer">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-200 leading-tight">Analytics</div>
                    <div className="text-[10px] text-slate-400 leading-tight">Optional anonymized page telemetry</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, analytics: e.target.checked }))}
                    aria-label="Enable optional analytics cookies"
                    className="w-4 h-4 accent-orange-500 cursor-pointer shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800 cursor-pointer">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-200 leading-tight">Marketing &amp; Ads</div>
                    <div className="text-[10px] text-slate-400 leading-tight">Personalized ad delivery consent</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.marketing}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, marketing: e.target.checked }))}
                    aria-label="Enable optional marketing cookies"
                    className="w-4 h-4 accent-orange-500 cursor-pointer shrink-0"
                  />
                </label>
              </div>
            )}

            {/* Compact Single-Row Action Bar */}
            <div className="flex flex-nowrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 min-w-0 min-h-[34px] bg-[#ea580c] hover:bg-[#c2410c] active:bg-[#9a3412] text-white font-bold text-[10px] sm:text-[11px] py-1.5 px-2 rounded-lg transition-all shadow-md shadow-orange-600/20 cursor-pointer text-center whitespace-nowrap"
              >
                Accept All
              </button>

              {isExpanded ? (
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="flex-1 min-w-0 min-h-[34px] bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] sm:text-[11px] py-1.5 px-2 rounded-lg transition-all cursor-pointer text-center whitespace-nowrap"
                >
                  Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  aria-expanded={isExpanded}
                  className="min-h-[34px] px-2 bg-slate-800/70 hover:bg-slate-700/80 text-slate-200 font-semibold text-[10px] sm:text-[11px] py-1.5 rounded-lg transition-all border border-slate-700/70 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>Options</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRejectOptional}
                className="min-h-[34px] px-2 bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-[10px] sm:text-[11px] py-1.5 rounded-lg transition-all border border-slate-700/60 cursor-pointer text-center whitespace-nowrap shrink-0"
              >
                Essential
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Floating Monogram 'S' Badge (hidden while compact cookie dock is visible) */}
      {!isVisible && (
        <div data-privacy-fab="true" className="fixed bottom-4 right-4 z-[9985] group select-none">
          <button
            type="button"
            onClick={handleReopen}
            className="relative w-11 h-11 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white flex items-center justify-center shadow-xl border-2 border-slate-900 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            title="Privacy & Cookie Preferences"
            aria-label="Open Privacy and Cookie Settings"
          >
            <span className="font-serif italic font-bold text-lg leading-none">S</span>
            <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 shadow-xs animate-pulse" />
          </button>
        </div>
      )}

      {showStatusModal && (
        <div
          className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade"
          onClick={() => setShowStatusModal(false)}
        >
          <div
            className="bg-[#141721] border border-slate-700 rounded-3xl p-6 max-w-sm w-full text-slate-100 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowStatusModal(false)}
              aria-label="Close privacy verification dialog"
              className="absolute after:content-[''] after:absolute after:-inset-2 top-3 right-3 w-7 h-7 min-w-[28px] min-h-[28px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Privacy &amp; Verification</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Barcoder Pro is verified by Sukanta Singha. We process 100% of barcodes locally in your browser with zero remote data collection.
            </p>
            <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-3">
              <span>Status: <strong className="text-emerald-400">Verified Safe</strong></span>
              <button
                type="button"
                onClick={() => { setShowStatusModal(false); handleReopen(); }}
                className="text-orange-400 hover:underline font-semibold cursor-pointer bg-transparent border-none p-0"
              >
                Change Cookies
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
