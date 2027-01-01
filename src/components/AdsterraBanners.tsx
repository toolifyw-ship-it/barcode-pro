import React, { useEffect, useRef, useState } from "react";
import {
  ADSTERRA_BANNERS_EVENT,
  areExtraBannersEnabled,
} from "../lib/adsterraMonetization";

type AdSlotState = "loading" | "filled" | "empty";

const AD_FILL_TIMEOUT_MS = 4500;

// Display Banners Hook:
// Enabled by default (`true`) so Adsterra slots load on desktop and mobile when real creatives
// are served, while collapsing cleanly when unfilled and allowing live toggle from Owner Dashboard.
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
 * Hook that triggers once a container enters within rootMargin of the viewport.
 * Improves ad viewability scores & CPM fill rates while keeping initial FCP/TBT fast.
 */
function useNearViewport<T extends HTMLElement>(rootMargin = "600px") {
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

function hasRealIframeCreative(body: HTMLElement | null | undefined): boolean {
  if (!body) return false;

  const nestedFrames = body.querySelectorAll("iframe");
  for (const frame of Array.from(nestedFrames)) {
    const src = frame.getAttribute("src")?.trim() || "";
    if (!src || src === "about:blank") continue;
    const rect = frame.getBoundingClientRect();
    const attrW = Number(frame.getAttribute("width") || "0");
    const attrH = Number(frame.getAttribute("height") || "0");
    if ((rect.width >= 40 && rect.height >= 20) || (attrW >= 40 && attrH >= 20)) {
      return true;
    }
  }

  const images = body.querySelectorAll("img");
  for (const img of Array.from(images)) {
    const rect = img.getBoundingClientRect();
    if (
      (img.complete && img.naturalWidth >= 40 && img.naturalHeight >= 20) ||
      (rect.width >= 40 && rect.height >= 20)
    ) {
      return true;
    }
  }

  const mediaNodes = body.querySelectorAll("video, canvas, svg, object, embed, ins, a");
  for (const node of Array.from(mediaNodes)) {
    const rect = node.getBoundingClientRect();
    if (rect.width >= 40 && rect.height >= 20) {
      return true;
    }
  }

  const directChildren = Array.from(body.children).filter(
    (child) => child.tagName !== "SCRIPT" && child.tagName !== "STYLE"
  );
  for (const child of directChildren) {
    const rect = child.getBoundingClientRect();
    const hasVisibleText = (child.textContent?.trim().length || 0) > 8;
    const hasMediaDescendant = Boolean(child.querySelector("iframe[src], img, video, canvas, svg"));
    if (rect.width >= 40 && rect.height >= 20 && (hasVisibleText || hasMediaDescendant)) {
      return true;
    }
  }

  return false;
}

function hasRealNativeCreative(container: HTMLElement | null | undefined): boolean {
  if (!container) return false;
  const nonScriptChildren = Array.from(container.children).filter(
    (child) => child.tagName !== "SCRIPT" && child.tagName !== "STYLE"
  );
  if (nonScriptChildren.length === 0) return false;

  if (container.scrollHeight < 30 && container.offsetHeight < 30) {
    return false;
  }

  for (const child of nonScriptChildren) {
    const hasVisibleText = (child.textContent?.trim().length || 0) > 8;
    const hasLargeImage = Array.from(child.querySelectorAll("img")).some((img) => {
      const rect = img.getBoundingClientRect();
      return (
        (img.complete && img.naturalWidth >= 40 && img.naturalHeight >= 20) ||
        (rect.width >= 40 && rect.height >= 20)
      );
    });
    const hasFrame = Boolean(child.querySelector("iframe[src]"));
    if (hasVisibleText || hasLargeImage || hasFrame) {
      return true;
    }
  }

  return false;
}

/**
 * Isolated Viewport-Lazy Adsterra Slot.
 * Stays visually collapsed while loading and removes itself cleanly when blocked or unfilled.
 */
export const AdsterraAdSlot: React.FC<{
  adKey: string;
  width: number;
  height: number;
  title: string;
  fallbackVariant?: "rectangle" | "leaderboard" | "mobile";
  className?: string;
  onNavigateInternal?: (path: string) => void;
  onStateChange?: (state: AdSlotState) => void;
}> = ({
  adKey,
  width,
  height,
  title,
  className = "",
  onStateChange,
}) => {
  const { ref: wrapperRef, isNear } = useNearViewport<HTMLDivElement>("600px");
  const containerRef = useRef<HTMLDivElement>(null);
  const [slotState, setSlotState] = useState<AdSlotState>("loading");

  useEffect(() => {
    onStateChange?.(slotState);
  }, [slotState, onStateChange]);

  useEffect(() => {
    if (!isNear || slotState === "empty") return;
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(adKey)) {
      setSlotState("empty");
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let settled = false;
    let observer: MutationObserver | null = null;
    let pollTimer: number | null = null;
    let timeoutTimer: number | null = null;

    const markFilled = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      setSlotState("filled");
    };

    const markEmpty = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      container.innerHTML = "";
      setSlotState("empty");
    };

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
      if (!doc) {
        markEmpty();
        return;
      }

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

      const inspectCreative = () => {
        if (settled) return;
        try {
          if (hasRealIframeCreative(doc.body)) {
            markFilled();
          }
        } catch {
          // Cross-origin frame check ignored safely
        }
      };

      if (doc.body && typeof MutationObserver !== "undefined") {
        observer = new MutationObserver(inspectCreative);
        observer.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
        });
      }

      pollTimer = window.setInterval(inspectCreative, 250);
    } catch {
      markEmpty();
      return;
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframe.contentWindow) return;
      if (event.data?.key !== adKey) return;
      if (event.data?.type === "ADSTERRA_BLOCKED") {
        markEmpty();
      }
    };
    window.addEventListener("message", handleMessage);

    timeoutTimer = window.setTimeout(() => {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (hasRealIframeCreative(doc?.body)) {
          markFilled();
          return;
        }
      } catch {
        // Treat inaccessible or timed-out slot as unfilled
      }
      markEmpty();
    }, AD_FILL_TIMEOUT_MS);

    return () => {
      window.removeEventListener("message", handleMessage);
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [isNear, slotState, adKey, width, height, title]);

  if (slotState === "empty") {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      style={slotState === "filled" ? { maxWidth: `${width}px`, height: `${height}px` } : undefined}
      className={
        slotState === "filled"
          ? `relative flex items-center justify-center overflow-hidden w-full ${className}`
          : "w-full h-px -mb-px overflow-hidden opacity-0 pointer-events-none"
      }
      aria-hidden={slotState !== "filled"}
    >
      <div
        ref={containerRef}
        className="relative flex items-center justify-center w-full max-w-full overflow-hidden"
      />
    </div>
  );
};

/**
 * 300x250 Medium Rectangle Banner
 * Collapses cleanly whenever no real ad unit is loaded.
 */
export const AdsterraRectangle300x250: React.FC<AdProps> = ({
  className = "",
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const [slotState, setSlotState] = useState<AdSlotState>("loading");

  if (!extraEnabled || slotState === "empty") return null;

  const isFilled = slotState === "filled";

  return (
    <div
      className={
        isFilled
          ? `ad-slot-wrapper my-3 max-w-full ${className}`
          : "w-full h-px -mb-px overflow-hidden opacity-0 pointer-events-none"
      }
      aria-hidden={!isFilled}
    >
      {isFilled && (
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 select-none">
          Advertisement
        </span>
      )}
      <div
        className={
          isFilled
            ? "ad-rectangle-responsive bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden shadow-xs flex items-center justify-center max-w-full"
            : "w-full"
        }
      >
        <AdsterraAdSlot
          adKey="5dcf231b67f4d5d4326eb80afbaf7f80"
          width={300}
          height={250}
          title="Advertisement"
          fallbackVariant="rectangle"
          onNavigateInternal={onNavigateInternal}
          onStateChange={setSlotState}
        />
      </div>
    </div>
  );
};

/**
 * Responsive Header/Footer Banner (Desktop 728x90, Mobile 320x50)
 * Collapses cleanly whenever no real ad unit is loaded.
 */
export const AdsterraResponsiveBanner: React.FC<AdProps> = ({
  className = "",
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : false
  );
  const [slotState, setSlotState] = useState<AdSlotState>("loading");

  useEffect(() => {
    if (!extraEnabled || typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      setSlotState("loading");
    };
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [extraEnabled]);

  if (!extraEnabled || slotState === "empty") return null;

  const isFilled = slotState === "filled";

  return (
    <div
      className={
        isFilled
          ? `ad-slot-wrapper my-4 px-2 max-w-full ${className}`
          : "w-full h-px -mb-px overflow-hidden opacity-0 pointer-events-none"
      }
      aria-hidden={!isFilled}
    >
      {isFilled && (
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 select-none">
          Advertisement
        </span>
      )}

      <div
        className={
          isFilled
            ? "w-full flex justify-center items-center min-h-[50px] md:min-h-[90px]"
            : "w-full"
        }
      >
        {isDesktop ? (
          <div
            className={
              isFilled
                ? "flex justify-center items-center ad-banner-responsive bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden shadow-xs"
                : "w-full"
            }
          >
            <AdsterraAdSlot
              key="desktop-728x90"
              adKey="c123a9382995bc40acd2e0aeb9965d63"
              width={728}
              height={90}
              title="Advertisement"
              fallbackVariant="leaderboard"
              onNavigateInternal={onNavigateInternal}
              onStateChange={setSlotState}
            />
          </div>
        ) : (
          <div
            className={
              isFilled
                ? "flex justify-center items-center ad-mobile-responsive bg-slate-900/40 border border-slate-800/60 rounded-lg overflow-hidden shadow-xs"
                : "w-full"
            }
          >
            <AdsterraAdSlot
              key="mobile-320x50"
              adKey="348725a6605e3b48ff87a73a267311e2"
              width={320}
              height={50}
              title="Advertisement"
              fallbackVariant="mobile"
              onNavigateInternal={onNavigateInternal}
              onStateChange={setSlotState}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Native Adsterra Banner
 * Collapses cleanly whenever no real ad unit is loaded.
 */
export const AdsterraNativeBanner: React.FC<AdProps> = ({
  className = "",
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const { ref: wrapperRef, isNear } = useNearViewport<HTMLDivElement>("600px");
  const containerRef = useRef<HTMLDivElement>(null);
  const nativeTargetRef = useRef<HTMLDivElement>(null);
  const [slotState, setSlotState] = useState<AdSlotState>("loading");

  useEffect(() => {
    if (!extraEnabled || !isNear || slotState === "empty") return;
    const host = containerRef.current;
    const nativeTarget = nativeTargetRef.current;
    if (!host || !nativeTarget) return;

    let settled = false;
    let observer: MutationObserver | null = null;
    let pollTimer: number | null = null;
    let timeoutTimer: number | null = null;

    const markFilled = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      setSlotState("filled");
    };

    const markEmpty = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      setSlotState("empty");
    };

    const inspectNative = () => {
      if (settled) return;
      if (hasRealNativeCreative(nativeTarget)) {
        markFilled();
      }
    };

    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(inspectNative);
      observer.observe(nativeTarget, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }

    pollTimer = window.setInterval(inspectNative, 250);

    const nativeSrc =
      "https://pl31448935.profitableratecpmnetwork.com/7e837b037212e65acf251eda0a3a4f79/invoke.js";
    const alreadyInjected = document.querySelector<HTMLScriptElement>(
      `script[src="${nativeSrc}"]`
    );
    let injectedScript: HTMLScriptElement | null = null;

    if (!alreadyInjected) {
      injectedScript = document.createElement("script");
      injectedScript.async = true;
      injectedScript.setAttribute("data-cfasync", "false");
      injectedScript.setAttribute("data-adsterra-native", "true");
      injectedScript.src = nativeSrc;
      injectedScript.onerror = markEmpty;
      host.appendChild(injectedScript);
    }

    timeoutTimer = window.setTimeout(() => {
      if (hasRealNativeCreative(nativeTarget)) {
        markFilled();
      } else {
        markEmpty();
      }
    }, AD_FILL_TIMEOUT_MS);

    return () => {
      observer?.disconnect();
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      injectedScript?.remove();
    };
  }, [extraEnabled, isNear, slotState]);

  if (!extraEnabled || slotState === "empty") return null;

  const isFilled = slotState === "filled";

  return (
    <div
      ref={wrapperRef}
      className={
        isFilled
          ? `ad-slot-wrapper my-4 px-2 max-w-full ${className}`
          : "w-full h-px -mb-px overflow-hidden opacity-0 pointer-events-none"
      }
      aria-hidden={!isFilled}
    >
      {isFilled && (
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5 select-none">
          Advertisement
        </span>
      )}
      <div
        ref={containerRef}
        className={
          isFilled
            ? "w-full max-w-4xl min-h-[108px] bg-slate-900/30 border border-slate-800/50 rounded-xl p-3 flex flex-col items-center justify-center overflow-hidden"
            : "w-full max-w-4xl overflow-hidden"
        }
      >
        <div
          ref={nativeTargetRef}
          id="container-7e837b037212e65acf251eda0a3a4f79"
          className="w-full"
        />
      </div>
    </div>
  );
};

/**
 * Unclipped Desktop Side Rail Slot (Audited Math: Center content max-w-6xl = 1152px).
 * - At 1440px: Margin is (1440 - 1152) / 2 = 144px per side. 120x600 rail fits without squeeze.
 * - At 1280px: Margin is (1280 - 1152) / 2 = 64px per side. 120px does not fit without squeeze (rail stays OFF).
 * - At 768px / 1024px: Side rail stays OFF (only in-content ads).
 * - At >= 1800px (dual) / >= 1500px (single): Reuses existing 300x250 key when genuine margin space allows.
 * - Dynamic config key support: If VITE_ADSTERRA_VERTICAL_120X600_KEY or VITE_ADSTERRA_VERTICAL_160X600_KEY is provided,
 *   120x600 / 160x600 rail mounts at 1440px+ with zero code changes.
 * - Zero fake ads & zero blank side gap: If no valid key is configured for the slot, returns null completely.
 */
export const AdsterraSideRail: React.FC<{
  side: "left" | "right";
  onNavigateInternal?: (path: string) => void;
}> = ({ side, onNavigateInternal }) => {
  const extraEnabled = useExtraBannersEnabled();
  const [slotState, setSlotState] = useState<AdSlotState>("loading");
  const [activeUnit, setActiveUnit] = useState<{
    key: string;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
    const key120 = envMeta.VITE_ADSTERRA_VERTICAL_120X600_KEY?.trim() || "";
    const key160 = envMeta.VITE_ADSTERRA_VERTICAL_160X600_KEY?.trim() || "";
    const existing300Key = "5dcf231b67f4d5d4326eb80afbaf7f80";

    const updateRail = () => {
      const width = window.innerWidth;
      // Center content max-w-6xl is 1152px. Available margin per side = (width - 1152) / 2
      const sideMargin = (width - 1152) / 2;

      // 1. Ultra-wide viewports (margin >= 324px for dual at 1800px, or >= 174px for single at 1500px):
      if (side === "left" ? width >= 1800 : width >= 1500) {
        if (existing300Key) {
          setActiveUnit({ key: existing300Key, width: 300, height: 250 });
          return;
        }
      }

      // 2. 1440px+ viewport with 160x600 key (requires sideMargin >= 164px -> width >= 1480px)
      if (key160 && width >= 1480 && sideMargin >= 164) {
        setActiveUnit({ key: key160, width: 160, height: 600 });
        return;
      }

      // 3. 1440px viewport with 120x600 key (sideMargin >= 120px -> width >= 1432px)
      if (key120 && width >= 1432 && sideMargin >= 120) {
        setActiveUnit({ key: key120, width: 120, height: 600 });
        return;
      }

      // 4. At 1280px (sideMargin is only 64px) or tab/laptop (768/1024), or when no vertical key exists:
      // Side rails do not mount (zero content squeeze, zero fake ads, zero blank side gap)
      setActiveUnit(null);
    };

    updateRail();
    window.addEventListener("resize", updateRail);
    return () => window.removeEventListener("resize", updateRail);
  }, [side]);

  if (!extraEnabled || !activeUnit || slotState === "empty") return null;

  const isFilled = slotState === "filled";

  return (
    <aside
      data-ad-side-rail={side}
      aria-label="Advertisement"
      aria-hidden={!isFilled}
      className={
        isFilled
          ? `fixed top-28 ${side === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3"} z-[20] flex flex-col items-center pointer-events-auto`
          : "fixed top-28 w-px h-px overflow-hidden opacity-0 pointer-events-none"
      }
      style={isFilled ? { width: `${activeUnit.width}px` } : undefined}
    >
      {isFilled && (
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 select-none">
          Advertisement
        </span>
      )}
      <div
        className={
          isFilled
            ? "bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden shadow-sm flex items-center justify-center"
            : "w-px h-px overflow-hidden"
        }
        style={isFilled ? { width: `${activeUnit.width}px`, height: `${activeUnit.height}px` } : undefined}
      >
        <AdsterraAdSlot
          key={`${activeUnit.key}-${activeUnit.width}`}
          adKey={activeUnit.key}
          width={activeUnit.width}
          height={activeUnit.height}
          title="Advertisement"
          fallbackVariant="rectangle"
          onNavigateInternal={onNavigateInternal}
          onStateChange={setSlotState}
        />
      </div>
    </aside>
  );
};

function isCookieBannerResolved(): boolean {
  try {
    return (
      localStorage.getItem("cookie_consent_accepted") === "true" ||
      sessionStorage.getItem("cookie_banner_dismissed_session") === "1"
    );
  } catch {
    return false;
  }
}

/**
 * Sequenced Mobile Sticky 320x50 Banner (< 768px only).
 * Waits strictly until BOTH Cookie prompt is resolved AND PWA Install banner is dismissed/hidden.
 * Stays below modals, dropdowns, toasts, and Cookie dock (z-[30]).
 */
export const AdsterraMobileStickyBar: React.FC<AdProps> = ({
  onNavigateInternal,
}) => {
  const extraEnabled = useExtraBannersEnabled();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );
  const [cookieResolved, setCookieResolved] = useState<boolean>(() => isCookieBannerResolved());
  const [pwaVisible, setPwaVisible] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [slotState, setSlotState] = useState<AdSlotState>("loading");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onMq = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onMq);

    const onCookieState = (event: Event) => {
      const detail = (event as CustomEvent<{ resolved?: boolean }>).detail;
      setCookieResolved(
        typeof detail?.resolved === "boolean" ? detail.resolved : isCookieBannerResolved()
      );
    };
    const onConsentUpdated = () => setCookieResolved(true);
    const onPwaState = (event: Event) => {
      const detail = (event as CustomEvent<{ visible?: boolean }>).detail;
      setPwaVisible(Boolean(detail?.visible));
    };

    window.addEventListener("barcoder:cookie-state", onCookieState);
    window.addEventListener("barcoder:consent-updated", onConsentUpdated);
    window.addEventListener("barcoder:pwa-state", onPwaState);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("barcoder:cookie-state", onCookieState);
      window.removeEventListener("barcoder:consent-updated", onConsentUpdated);
      window.removeEventListener("barcoder:pwa-state", onPwaState);
    };
  }, []);

  const canMount = extraEnabled && isMobile && cookieResolved && !pwaVisible && !dismissed && slotState !== "empty";
  const isFilled = canMount && slotState === "filled";

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isFilled) {
      document.body.style.paddingBottom = "calc(78px + env(safe-area-inset-bottom, 0px))";
    } else if (!document.querySelector('[data-cookie-dock="true"]')) {
      document.body.style.paddingBottom = "";
    }
    return () => {
      if (!document.querySelector('[data-cookie-dock="true"]')) {
        document.body.style.paddingBottom = "";
      }
    };
  }, [isFilled]);

  if (!canMount) return null;

  return (
    <aside
      data-mobile-sticky-ad="true"
      aria-label="Advertisement"
      aria-hidden={!isFilled}
      className={
        isFilled
          ? "fixed bottom-0 left-0 right-0 z-[30] bg-slate-950/95 border-t border-slate-800 backdrop-blur-md px-2 pt-1 pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center shadow-2xl"
          : "fixed bottom-0 left-0 w-px h-px overflow-hidden opacity-0 pointer-events-none"
      }
    >
      {isFilled && (
        <div className="w-full max-w-[360px] flex items-center justify-between mb-0.5 px-1">
          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider select-none">
            Advertisement
          </span>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Close advertisement"
            className="relative after:content-[''] after:absolute after:-inset-2 w-6 h-6 min-w-[24px] min-h-[24px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer border border-slate-700"
          >
            ×
          </button>
        </div>
      )}
      <div className={isFilled ? "w-[320px] h-[50px] flex items-center justify-center overflow-hidden" : "w-px h-px overflow-hidden"}>
        <AdsterraAdSlot
          key="sticky-mobile-320x50"
          adKey="348725a6605e3b48ff87a73a267311e2"
          width={320}
          height={50}
          title="Advertisement"
          fallbackVariant="mobile"
          onNavigateInternal={onNavigateInternal}
          onStateChange={setSlotState}
        />
      </div>
    </aside>
  );
};
