import React, { useState, useEffect } from "react";
import { ShieldAlert, X, HelpCircle, RefreshCw, Clock } from "lucide-react";

const SNOOZE_STORAGE_KEY = "barcoder_adblock_snooze_until";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Respectful, Non-Intrusive Ad-Blocker Detector & Notice
 * - Delayed idle check (2.5s) so First Contentful Paint & barcode tools are never delayed
 * - Respects recurring visitors: 1-click snooze persists for 7 days in localStorage
 *   instead of nagging loyal merchants on every tab reload
 * - Zero layout shift & strict max-w-full containment
 */
export const AdBlockerNotice: React.FC = () => {
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      if (sessionStorage.getItem("adblock_notice_dismissed") === "true") {
        return true;
      }
      const snoozeUntil = Number(localStorage.getItem(SNOOZE_STORAGE_KEY) || "0");
      if (snoozeUntil > Date.now()) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });
  const [showInstructions, setShowInstructions] = useState<boolean>(false);

  useEffect(() => {
    if (isDismissed) return;

    const detectAdBlock = () => {
      try {
        const bait = document.createElement("div");
        bait.className =
          "pub_300x250 pub_728x90 text-ad textAd ad-banner adsbox ad-placement fixed -left-[9999px] -top-[9999px] w-px h-px pointer-events-none";
        document.body.appendChild(bait);

        setTimeout(() => {
          const style = window.getComputedStyle(bait);
          const blocked =
            bait.offsetHeight === 0 ||
            bait.clientHeight === 0 ||
            style.display === "none" ||
            style.visibility === "hidden";

          if (blocked) {
            setIsBlocked(true);
          }
          if (document.body.contains(bait)) {
            document.body.removeChild(bait);
          }
        }, 160);
      } catch {
        // Non-blocking fallback
      }
    };

    const timer = setTimeout(detectAdBlock, 2500);

    const handleMsg = (e: MessageEvent) => {
      if (e.data?.type === "ADSTERRA_BLOCKED") {
        setIsBlocked(true);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowInstructions(false);
      }
    };
    window.addEventListener("message", handleMsg);
    window.addEventListener("keydown", handleEsc);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", handleMsg);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isDismissed]);

  const handleSnoozeSevenDays = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem("adblock_notice_dismissed", "true");
      localStorage.setItem(SNOOZE_STORAGE_KEY, String(Date.now() + SEVEN_DAYS_MS));
    } catch {
      // Storage unavailable
    }
  };

  const handleReload = () => {
    try {
      localStorage.removeItem(SNOOZE_STORAGE_KEY);
      sessionStorage.removeItem("adblock_notice_dismissed");
    } catch {}
    window.location.reload();
  };

  if (!isBlocked || isDismissed) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Free Community Support Notice"
      className="w-full max-w-full overflow-hidden bg-slate-900/95 border-b border-amber-500/25 px-3 py-2 text-slate-200 text-xs shadow-sm transition-all"
    >
      <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 text-center sm:text-left min-w-0">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="leading-snug">
            <strong className="text-amber-300 font-semibold">Keep Barcoder Pro 100% Free: </strong>
            All 18 barcode &amp; QR engines run locally with zero paywalls. Whitelisting our domain helps fund free maintenance—or snooze this reminder for 7 days.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="inline-flex items-center gap-1 min-h-[44px] text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Whitelist Guide</span>
          </button>

          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center gap-1 min-h-[44px] text-[11px] font-semibold text-amber-300 hover:text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1.5 rounded-lg border border-amber-500/30 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3 h-3" />
            <span>I&apos;ve Whitelisted</span>
          </button>

          <button
            type="button"
            onClick={handleSnoozeSevenDays}
            className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] text-[11px] font-semibold text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            title="Hide this reminder for 7 days"
            aria-label="Dismiss and snooze notice for 7 days"
          >
            <Clock className="w-3 h-3" />
            <span>7d Snooze</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showInstructions && (
        <div className="max-w-3xl mx-auto mt-2 p-3 bg-slate-950/90 border border-slate-800 rounded-xl text-[11px] text-slate-300 leading-relaxed">
          <p className="font-bold text-white mb-1">
            Whitelist Barcoder Pro in 3 quick steps:
          </p>
          <ol className="list-decimal list-inside space-y-1 text-slate-400">
            <li>Click your AdBlock, uBlock Origin, or Brave Shields icon in the browser bar.</li>
            <li>Toggle <strong>&quot;Pause / Disable on this site&quot;</strong> for our barcode studio.</li>
            <li>Click <strong>&quot;I&apos;ve Whitelisted&quot;</strong> above to reload cleanly.</li>
          </ol>
        </div>
      )}
    </div>
  );
};
