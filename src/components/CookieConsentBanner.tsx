import React, { useState, useEffect } from "react";
import { Cookie, X, ShieldCheck, SlidersHorizontal } from "lucide-react";

interface CookieConsentBannerProps {
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  isDarkMode?: boolean;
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
 * Theme-matched to Barcoder Pro (Light & Dark, Blue & Emerald palette) with
 * 1-click open/close controls across mobile, tablet, laptop & desktop under
 * GDPR / CCPA / India DPDP Act 2023.
 */
export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPrivacy,
  onOpenTerms,
  isDarkMode = true,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [prefs, setPrefs] = useState<CookiePreferences>(() => loadStoredPreferences());

  const isCookieResolved = (): boolean => {
    try {
      return (
        localStorage.getItem(CONSENT_STORAGE_KEY) === "true" ||
        sessionStorage.getItem(CONSENT_SESSION_DISMISS_KEY) === "1"
      );
    } catch {
      return false;
    }
  };

  const emitCookieState = (visible: boolean, resolved: boolean) => {
    try {
      window.dispatchEvent(
        new CustomEvent("barcoder:cookie-state", { detail: { visible, resolved } })
      );
    } catch {}
  };

  useEffect(() => {
    try {
      if (!isCookieResolved()) {
        emitCookieState(false, false);
        const timer = setTimeout(() => {
          setIsVisible(true);
          emitCookieState(true, false);
        }, 1800);
        return () => clearTimeout(timer);
      }
      emitCookieState(false, true);
    } catch {
      setIsVisible(true);
      emitCookieState(true, false);
    }
  }, []);

  useEffect(() => {
    if (!isVisible && !showStatusModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowStatusModal(false);
        if (isVisible) {
          try {
            sessionStorage.setItem(CONSENT_SESSION_DISMISS_KEY, "1");
          } catch {}
          emitCookieState(false, true);
        }
        setIsVisible(false);
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, showStatusModal]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isVisible) {
      document.body.style.paddingBottom = isExpanded ? "140px" : "70px";
    } else if (!document.querySelector('[data-mobile-sticky-ad="true"][aria-hidden="false"]')) {
      document.body.style.paddingBottom = "";
    }
    return () => {
      if (!document.querySelector('[data-mobile-sticky-ad="true"][aria-hidden="false"]')) {
        document.body.style.paddingBottom = "";
      }
    };
  }, [isVisible, isExpanded]);

  useEffect(() => {
    const handleOpenRequest = () => {
      setPrefs(loadStoredPreferences());
      setIsExpanded(false);
      setIsVisible(true);
      emitCookieState(true, false);
    };
    window.addEventListener("barcoder:open-cookie-banner", handleOpenRequest);
    return () => window.removeEventListener("barcoder:open-cookie-banner", handleOpenRequest);
  }, []);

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
    emitCookieState(false, true);
  };

  const handleAcceptAll = () => persistConsent(true, true);
  const handleRejectOptional = () => persistConsent(false, false);
  const handleSavePreferences = () => persistConsent(prefs.analytics, prefs.marketing);

  // 'X' close strictly saves Essential Only (never Accept All)
  const handleClose = () => {
    persistConsent(false, false);
  };

  const handleReopen = () => {
    setPrefs(loadStoredPreferences());
    setIsExpanded(false);
    setIsVisible(true);
    emitCookieState(true, false);
  };

  const surfaceClass = isDarkMode
    ? "bg-slate-900/95 border-slate-800 text-slate-100 shadow-2xl shadow-black/40"
    : "bg-white/95 border-slate-200 text-slate-800 shadow-xl shadow-slate-900/10";

  const closeBtnClass = isDarkMode
    ? "text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-700 border-slate-700/80"
    : "text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-200";

  const secondaryBtnClass = isDarkMode
    ? "bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700/70"
    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200";

  const linkClass = isDarkMode
    ? "text-blue-400 hover:text-blue-300 decoration-blue-400/70"
    : "text-blue-600 hover:text-blue-700 decoration-blue-600/60";

  return (
    <>
      {isVisible && (
        <aside
          data-cookie-dock="true"
          className="fixed bottom-1 left-1 right-1 sm:bottom-4 sm:left-auto sm:right-4 sm:w-[380px] md:w-[400px] z-[9990] animate-fade max-w-[calc(100vw-8px)] sm:max-w-[calc(100vw-32px)] box-border transition-all duration-200 pb-[calc(0.125rem+env(safe-area-inset-bottom,0px))]"
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
        >
          <div className={`border rounded-xl sm:rounded-2xl p-2 sm:p-2.5 backdrop-blur-xl relative max-h-[55vh] overflow-y-auto ${surfaceClass}`}>
            {/* Compact Header with 1-Click Flush Inside-Card X Close Button */}
            <div className="flex items-center justify-between gap-1.5 mb-0.5 sm:mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${
                    isDarkMode ? "bg-blue-500/20 text-blue-400" : "bg-blue-600/10 text-blue-600"
                  }`}
                >
                  <Cookie className="w-3 h-3" />
                </span>
                <h2
                  id="cookie-consent-title"
                  className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider select-none m-0 truncate ${
                    isDarkMode ? "text-white" : "text-slate-900"
                  }`}
                >
                  Cookie &amp; Privacy
                </h2>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                    isDarkMode
                      ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                      : "bg-blue-50 text-blue-700 border border-blue-200"
                  }`}
                >
                  Consent
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className={`w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center border transition-colors rounded-xl cursor-pointer shrink-0 ${closeBtnClass}`}
                aria-label="Close cookie consent dialog"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p
              id="cookie-consent-desc"
              className={`text-[10px] sm:text-[11px] leading-snug mb-1.5 sm:mb-2 font-normal ${
                isDarkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              We use essential storage for your preferences and optional cookies for traffic analytics and ads. See our{" "}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className={`underline underline-offset-2 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline ${linkClass}`}
              >
                Privacy
              </button>{" "}
              &amp;{" "}
              <button
                type="button"
                onClick={onOpenTerms}
                className={`underline underline-offset-2 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline ${linkClass}`}
              >
                Terms
              </button>
              .
            </p>

            {/* Expandable Granular Cookie Preference Toggles (1-Click Open / Close) */}
            {isExpanded && (
              <div
                className={`space-y-1.5 mb-2 border rounded-xl p-2 text-[11px] ${
                  isDarkMode
                    ? "bg-slate-950/90 border-slate-800"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className={`font-bold leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      Essential Storage
                    </div>
                    <div className={`text-[10px] leading-tight ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      Theme, Saved Vault &amp; offline PWA cache
                    </div>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 border ${
                      isDarkMode
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    Always On
                  </span>
                </div>

                <label
                  className={`flex items-center justify-between gap-2 pt-1.5 border-t cursor-pointer ${
                    isDarkMode ? "border-slate-800" : "border-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`font-bold leading-tight ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                      Analytics
                    </div>
                    <div className={`text-[10px] leading-tight ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      Optional anonymized page telemetry
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, analytics: e.target.checked }))}
                    aria-label="Enable optional analytics cookies"
                    className="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                  />
                </label>

                <label
                  className={`flex items-center justify-between gap-2 pt-1.5 border-t cursor-pointer ${
                    isDarkMode ? "border-slate-800" : "border-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`font-bold leading-tight ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                      Marketing &amp; Ads
                    </div>
                    <div className={`text-[10px] leading-tight ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      Personalized ad delivery consent
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.marketing}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, marketing: e.target.checked }))}
                    aria-label="Enable optional marketing cookies"
                    className="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                  />
                </label>
              </div>
            )}

            {/* Compact Single-Row Action Bar */}
            <div className="flex flex-nowrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 min-w-0 min-h-[34px] bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-[10px] sm:text-[11px] py-1.5 px-2 rounded-lg transition-all shadow-sm cursor-pointer text-center whitespace-nowrap"
              >
                Accept All
              </button>

              {isExpanded ? (
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="flex-1 min-w-0 min-h-[34px] bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-[10px] sm:text-[11px] py-1.5 px-2 rounded-lg transition-all cursor-pointer text-center whitespace-nowrap"
                >
                  Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  aria-expanded={isExpanded}
                  className={`min-h-[34px] px-2 font-semibold text-[10px] sm:text-[11px] py-1.5 rounded-lg transition-all border cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${secondaryBtnClass}`}
                >
                  <SlidersHorizontal className={`w-3 h-3 shrink-0 ${isDarkMode ? "text-blue-400" : "text-blue-600"}`} />
                  <span>Options</span>
                </button>
              )}

              <button
                type="button"
                onClick={isExpanded ? () => setIsExpanded(false) : handleRejectOptional}
                className={`min-h-[34px] px-2 font-semibold text-[10px] sm:text-[11px] py-1.5 rounded-lg transition-all border cursor-pointer text-center whitespace-nowrap shrink-0 ${secondaryBtnClass}`}
              >
                {isExpanded ? "Hide" : "Essential"}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Floating Monogram 'S' Badge (hidden on mobile <640px and while compact cookie dock is visible) */}
      {!isVisible && (
        <div data-privacy-fab="true" className="hidden sm:block fixed bottom-4 right-4 z-[9985] group select-none">
          <button
            type="button"
            onClick={handleReopen}
            className={`relative w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-xl border-2 transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
              isDarkMode ? "border-slate-900" : "border-white"
            }`}
            title="Privacy & Cookie Preferences"
            aria-label="Open Privacy and Cookie Settings"
          >
            <span className="font-serif italic font-bold text-lg leading-none">S</span>
            <span
              className={`absolute top-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 shadow-xs animate-pulse ${
                isDarkMode ? "border-slate-900" : "border-white"
              }`}
            />
          </button>
        </div>
      )}

      {showStatusModal && (
        <div
          className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade"
          onClick={() => setShowStatusModal(false)}
        >
          <div
            className={`border rounded-3xl p-6 max-w-sm w-full shadow-2xl relative ${surfaceClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowStatusModal(false)}
              aria-label="Close privacy verification dialog"
              className={`absolute top-3 right-3 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border cursor-pointer transition-colors ${closeBtnClass}`}
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-3 pr-10">
              <ShieldCheck className={`w-6 h-6 shrink-0 ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`} />
              <h3 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Privacy &amp; Verification
              </h3>
            </div>
            <p className={`text-xs leading-relaxed mb-4 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
              Barcoder Pro is verified by Sukanta Singha. We process 100% of barcodes locally in your browser with zero remote data collection.
            </p>
            <div
              className={`flex items-center justify-between text-xs border-t pt-3 ${
                isDarkMode ? "text-slate-400 border-slate-800" : "text-slate-600 border-slate-200"
              }`}
            >
              <span>
                Status:{" "}
                <strong className={isDarkMode ? "text-emerald-400" : "text-emerald-600"}>
                  Verified Safe
                </strong>
              </span>
              <button
                type="button"
                onClick={() => { setShowStatusModal(false); handleReopen(); }}
                className={`hover:underline font-semibold cursor-pointer bg-transparent border-none p-0 ${linkClass}`}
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
