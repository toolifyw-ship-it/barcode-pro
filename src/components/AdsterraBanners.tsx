import React, { useEffect, useRef, useState } from "react";
import { Layers, Bookmark, ScanLine, ArrowUpRight } from "lucide-react";
import {
  ADSTERRA_BANNERS_EVENT,
  areExtraBannersEnabled,
} from "../lib/adsterraMonetization";

// Display Banners Hook:
// Enabled by default (`true`) so all Adsterra banner slots (728x90, 320x50, 300x250, Native)
// render immediately on desktop and mobile just like before, while allowing live toggle from Owner Dashboard.
function useExtraBannersEnabled(): boolean {
  const [enabled, setEnabled] = useState<boolean>(() => areExtraBannersEnabled());

  useEffect(() => {
    const sync = () => setEnabled(areExtraBannersEnabled());
    sync();
    window.addEventListener(ADSTERRA_BANNERS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ADSTERRA_BANNERS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return enabled;
}

interface AdProps {
  className?: string;
  onNavigateInternal?: (path: string) => void;
}

/**
 * Hook that triggers once a container enters within 260px of the viewport.
 * Improves ad viewability scores & CPM fill rates while keeping initial FCP/TBT fast.
 */
function useNearViewport<T extends HTMLElement>(rootMargin = "260px") {
  const ref = useRef<T | null>(null);
  const [isNear, setIsNear] = useState<boolean>(false);

  useEffect(() => {
    if (isNear) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isNear, rootMargin]);

  return { ref, isNear };
}

/**
 * Clean, Professional House Utility / Partner Fallback Card
 * Rendered inside the exact reserved slot dimensions when an ad-blocker blocks third-party scripts
 * or when an ad network returns an unfilled impression—maintaining 100% fill aesthetics & zero CLS.
 */
const HouseFallbackSlot: React.FC<{
  variant: "rectangle" | "leaderboard" | "mobile" | "native";
  onNavigateInternal?: (path: string) => void;
}> = ({ variant, onNavigateInternal }) => {
  const go = (path: string) => {
    if (onNavigateInternal) {
      onNavigateInternal(path);
    } else {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={() => go("/bulk-barcode-generator")}
        className="w-full h-[50px] px-3 bg-slate-900/95 hover:bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-blue-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-white truncate">
              Bulk Batch Creator — Up to 250 Codes Free
            </p>
            <p className="text-[9px] text-slate-400 truncate">
              1-Click Sequential SKU &amp; ZIP Export
            </p>
          </div>
        </div>
        <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
      </button>
    );
  }

  if (variant === "leaderboard") {
    return (
      <div className="w-full h-[90px] px-5 bg-slate-900/95 border border-slate-800 rounded-xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-blue-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/15 text-blue-400">
                Barcoder Pro Studio
              </span>
              <span className="text-xs font-bold text-white truncate">
                Generate 250+ Sequential Retail &amp; Warehouse Labels in One ZIP
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate mt-1">
              Auto Modulo-10 checksums for EAN-13 &amp; UPC-A, CSV spreadsheet import, and saved project templates.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => go("/saved-projects")}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
          >
            Saved Projects
          </button>
          <button
            type="button"
            onClick={() => go("/bulk-barcode-generator")}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <span>Open Bulk Creator</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (variant === "native") {
    return (
      <div className="w-full min-h-[80px] grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
        <button
          type="button"
          onClick={() => go("/bulk-barcode-generator")}
          className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 text-left transition-colors cursor-pointer flex items-start gap-3 min-w-0"
        >
          <Layers className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">Batch Barcode ZIP Engine</p>
            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
              Create 100–250 sequential SKU, EAN-13, or QR graphics in seconds.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => go("/saved-projects")}
          className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 text-left transition-colors cursor-pointer flex items-start gap-3 min-w-0"
        >
          <Bookmark className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">Saved Projects &amp; Favorites</p>
            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
              Store brand colors, QR templates, and recurring retail SKUs locally.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => go("/barcode-scanner")}
          className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 text-left transition-colors cursor-pointer flex items-start gap-3 min-w-0"
        >
          <ScanLine className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">Instant Web Camera Scanner</p>
            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
              Verify printed labels directly from your phone or laptop webcam.
            </p>
          </div>
        </button>
      </div>
    );
  }

  // Default: 300x250 rectangle fallback
  return (
    <div className="w-full h-[250px] p-5 bg-slate-900/95 border border-slate-800 rounded-xl flex flex-col justify-between text-left">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-blue-500/15 text-blue-400">
          Pro Merchant Workflow
        </span>
        <h4 className="text-sm font-extrabold text-white leading-snug">
          Save Recurring SKUs &amp; Print Bulk Sticker Sheets Free
        </h4>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Bookmark your custom barcode colors in <strong>Saved Projects</strong> or batch-export up to 250 high-DPI labels in one click.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          onClick={() => go("/saved-projects")}
          className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer transition-colors text-center"
        >
          Saved Vault
        </button>
        <button
          type="button"
          onClick={() => go("/bulk-barcode-generator")}
          className="py-2 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold cursor-pointer transition-colors text-center"
        >
          Bulk Studio ↗
        </button>
      </div>
    </div>
  );
};

/**
 * Isolated Viewport-Lazy Adsterra Slot with Automatic Unfilled / Ad-Block Fallback
 */
export const AdsterraAdSlot: React.FC<{
  adKey: string;
  width: number;
  height: number;
  title: string;
  fallbackVariant: "rectangle" | "leaderboard" | "mobile";
  className?: string;
  onNavigateInternal?: (path: string) => void;
}> = ({
  adKey,
  width,
  height,
  title,
  fallbackVariant,
  className = "",
  onNavigateInternal,
}) => {
  const { ref: wrapperRef, isNear } = useNearViewport<HTMLDivElement>("600px");
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFallback, setShowFallback] = useState<boolean>(false);

  useEffect(() => {
    if (!isNear || showFallback) return;
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(adKey)) {
      setShowFallback(true);
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.title = title;
    iframe.width = `${width}`;
    iframe.height = `${height}`;
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.className = "border-0 overflow-hidden max-w-full block mx-auto";
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("frameborder", "0");

    container.appendChild(iframe);

    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <base target="_blank">
              <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                html, body {
                  width: 100%;
                  height: 100%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  background: transparent;
                  overflow: hidden;
                }
              </style>
            </head>
            <body>
              <script type="text/javascript">
                atOptions = {
                  'key' : '${adKey}',
                  'format' : 'iframe',
                  'height' : ${height},
                  'width' : ${width},
                  'params' : {}
                };
              </script>
              <script 
                type="text/javascript" 
                src="https://www.highrevenueformat.com/${adKey}/invoke.js"
                onload="if(window.location.origin && window.location.origin !== 'null'){window.parent.postMessage({ type: 'ADSTERRA_LOADED', key: '${adKey}' }, window.location.origin);}"
                onerror="if(window.location.origin && window.location.origin !== 'null'){window.parent.postMessage({ type: 'ADSTERRA_BLOCKED', key: '${adKey}' }, window.location.origin);}"
              ></script>
            </body>
          </html>
        `);
        doc.close();
      }
    } catch {
      setShowFallback(true);
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframe.contentWindow) return;
      if (event.data?.key !== adKey) return;
      if (event.data?.type === "ADSTERRA_BLOCKED") {
        setShowFallback(true);
      }
    };
    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [isNear, showFallback, adKey, width, height, title]);

  const sizeClass =
    fallbackVariant === "rectangle"
      ? "w-full max-w-[300px] min-h-[250px] h-[250px]"
      : fallbackVariant === "leaderboard"
        ? "w-full max-w-[728px] min-h-[90px] h-[90px]"
        : "w-full max-w-[320px] min-h-[50px] h-[50px]";

  return (
    <div
      ref={wrapperRef}
      className={`relative flex items-center justify-center overflow-hidden ${sizeClass} ${
        showFallback ? "" : "ad-skeleton-wrapper"
      } ${className}`}
    >
      {showFallback ? (
        <HouseFallbackSlot
          variant={fallbackVariant}
          onNavigateInternal={onNavigateInternal}
        />
      ) : (
        <>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0 select-none">
            <span className="text-[10px] font-bold text-slate-500/80 uppercase tracking-widest">
              {title}
            </span>
            <span className="text-[9px] text-slate-600/70 mt-0.5">
              {width} × {height}
            </span>
          </div>
          <div
            ref={containerRef}
            className="relative z-10 flex items-center justify-center w-full max-w-full overflow-hidden"
          />
        </>
      )}
    </div>
  );
};

/**
 * 300x250 Medium Rectangle Banner (Live by default; toggleable from Owner Dashboard)
 */
export const AdsterraRectangle300x250: React.FC<AdProps> = ({
  className = "",
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  if (!extraEnabled) return null;

  return (
    <div className={`ad-slot-wrapper my-3 max-w-full ${className}`}>
      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 select-none">
        Sponsored Partner Slot
      </span>
      <div className="ad-rectangle-responsive bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden shadow-xs flex items-center justify-center max-w-full">
        <AdsterraAdSlot
          adKey="5dcf231b67f4d5d4326eb80afbaf7f80"
          width={300}
          height={250}
          title="Sponsored 300x250"
          fallbackVariant="rectangle"
          onNavigateInternal={onNavigateInternal}
        />
      </div>
    </div>
  );
};

/**
 * Responsive Header/Footer Banner (Live by default; uses matchMedia so hidden 0x0 slots never mount)
 */
export const AdsterraResponsiveBanner: React.FC<AdProps> = ({
  className = "",
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : false
  );

  useEffect(() => {
    if (!extraEnabled || typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [extraEnabled]);

  if (!extraEnabled) return null;

  return (
    <div className={`ad-slot-wrapper my-4 px-2 max-w-full ${className}`}>
      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 select-none">
        Sponsored Partner Slot
      </span>

      <div className="w-full flex justify-center items-center min-h-[50px] md:min-h-[90px]">
        {isDesktop ? (
          <div className="flex justify-center items-center ad-banner-responsive bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden shadow-xs">
            <AdsterraAdSlot
              adKey="c123a9382995bc40acd2e0aeb9965d63"
              width={728}
              height={90}
              title="Sponsored 728x90"
              fallbackVariant="leaderboard"
              onNavigateInternal={onNavigateInternal}
            />
          </div>
        ) : (
          <div className="flex justify-center items-center ad-mobile-responsive bg-slate-900/40 border border-slate-800/60 rounded-lg overflow-hidden shadow-xs">
            <AdsterraAdSlot
              adKey="348725a6605e3b48ff87a73a267311e2"
              width={320}
              height={50}
              title="Sponsored 320x50"
              fallbackVariant="mobile"
              onNavigateInternal={onNavigateInternal}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Native Adsterra Banner (Live by default; toggleable from Owner Dashboard)
 */
export const AdsterraNativeBanner: React.FC<AdProps> = ({
  className = "",
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const { ref: wrapperRef, isNear } = useNearViewport<HTMLDivElement>("600px");
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFallback, setShowFallback] = useState<boolean>(false);

  useEffect(() => {
    if (!extraEnabled || !isNear || showFallback) return;
    const host = containerRef.current;
    if (!host) return;

    const existingScript = host.querySelector("script");
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src =
      "https://pl31448935.profitableratecpmnetwork.com/7e837b037212e65acf251eda0a3a4f79/invoke.js";
    script.onerror = () => {
      setShowFallback(true);
    };
    host.appendChild(script);

    return () => {
      script.remove();
    };
  }, [extraEnabled, isNear, showFallback]);

  if (!extraEnabled) return null;

  return (
    <div ref={wrapperRef} className={`ad-slot-wrapper my-4 px-2 max-w-full ${className}`}>
      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5 select-none">
        Recommended Merchant Tools
      </span>
      <div
        ref={containerRef}
        className="w-full max-w-4xl min-h-[108px] bg-slate-900/30 border border-slate-800/50 rounded-xl p-3 flex flex-col items-center justify-center overflow-hidden"
      >
        {showFallback ? (
          <HouseFallbackSlot variant="native" onNavigateInternal={onNavigateInternal} />
        ) : (
          <div
            id="container-7e837b037212e65acf251eda0a3a4f79"
            className="w-full min-h-[80px]"
          />
        )}
      </div>
    </div>
  );
};

