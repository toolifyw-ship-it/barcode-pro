import React, { useState, useEffect } from "react";
import { Cookie, X, ShieldCheck } from "lucide-react";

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
 * Enterprise Cookie Consent & Privacy Bottom Banner
 * Supports granular Essential / Analytics / Marketing toggles, 1-click Reject Non-Essential,
 * Save Preferences, and Accept All under GDPR / CCPA / India DPDP Act 2023.
 */
export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [prefs, setPrefs] = useState<CookiePreferences>(() => loadStoredPreferences());

  useEffect(() => {
    try {
      const consent = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (consent !== "true") {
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
    setIsVisible(false);
  };

  const handleAcceptAll = () => persistConsent(true, true);
  const handleRejectOptional = () => persistConsent(false, false);
  const handleSavePreferences = () => persistConsent(prefs.analytics, prefs.marketing);

  const handleClose = () => {
    setIsVisible(false);
  };

  const handleReopen = () => {
    setPrefs(loadStoredPreferences());
    setIsVisible(true);
  };

  return (
    <>
      {isVisible && (
        <aside
          className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-auto sm:right-6 sm:max-w-md z-[9990] animate-fade max-w-[calc(100vw-24px)] box-border"
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
        >
          <div className="bg-[#141721]/98 border border-slate-700/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl text-slate-100 relative max-h-[88vh] overflow-y-auto">
            <button
              type="button"
              onClick={handleClose}
              className="absolute after:content-[''] after:absolute after:-inset-2 top-3 right-3 w-7 h-7 min-w-[28px] min-h-[28px] flex items-center justify-center text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800/80 cursor-pointer"
              aria-label="Close cookie consent dialog"
              title="Close notification"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-3 pr-8">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-orange-500/20 text-orange-500 shrink-0">
                <Cookie className="w-4 h-4 text-orange-500" />
              </span>
              <h2
                id="cookie-consent-title"
                className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white select-none m-0"
              >
                COOKIE CONSENT &amp; PRIVACY
              </h2>
            </div>

            <p
              id="cookie-consent-desc"
              className="text-xs sm:text-[13px] leading-relaxed text-slate-300/90 mb-4 font-normal"
            >
              Manage your consent preferences under GDPR &amp; India DPDP Act 2023. Barcode generation always stays 100% local in your browser. Learn more in our{" "}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-orange-500 hover:text-orange-400 underline decoration-orange-500/80 underline-offset-4 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline"
              >
                Privacy Policy
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={onOpenTerms}
                className="text-orange-500 hover:text-orange-400 underline decoration-orange-500/80 underline-offset-4 font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 inline"
              >
                Terms of Service
              </button>
              .
            </p>

            {/* Granular Cookie Preference Toggles */}
            <div className="space-y-2 mb-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">Essential Storage</div>
                  <div className="text-[11px] text-slate-400">Theme, Saved Vault &amp; offline PWA cache (Always Active)</div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase shrink-0">
                  Always On
                </span>
              </div>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-200">Analytics</div>
                  <div className="text-[11px] text-slate-400">Optional anonymized page telemetry</div>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.analytics}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, analytics: e.target.checked }))}
                  aria-label="Enable optional analytics cookies"
                  className="w-4 h-4 accent-orange-500 cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-200">Marketing &amp; Ads</div>
                  <div className="text-[11px] text-slate-400">Personalized ad delivery consent</div>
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 min-w-[110px] min-h-[44px] bg-[#ea580c] hover:bg-[#c2410c] active:bg-[#9a3412] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-orange-600/25 cursor-pointer text-center"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                className="flex-1 min-w-[110px] min-h-[44px] bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer text-center"
              >
                Save Choices
              </button>
              <button
                type="button"
                onClick={handleRejectOptional}
                className="min-h-[44px] px-4 bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 rounded-xl transition-all border border-slate-700/60 cursor-pointer text-center"
              >
                Essential Only
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Floating Monogram 'S' Badge */}
      <div className="fixed bottom-4 right-4 z-[9985] group select-none">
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
