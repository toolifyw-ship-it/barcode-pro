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
          Sponsored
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
          title="Sponsored advertisement"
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
          Sponsored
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
              title="Sponsored advertisement"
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
              title="Sponsored advertisement"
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

    const existingScript = host.querySelector("script");
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src =
      "https://pl31448935.profitableratecpmnetwork.com/7e837b037212e65acf251eda0a3a4f79/invoke.js";
    script.onerror = markEmpty;
    host.appendChild(script);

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
      script.remove();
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
          Recommended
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
