import React, { useEffect } from "react";
import { SITE_CONFIG } from "../lib/siteConfig";

interface AfterInteractiveScriptProps {
  id: string;
  src?: string;
  inlineCode?: string;
  dataCfAsync?: string;
  crossOrigin?: "anonymous" | "use-credentials";
  target?: "head" | "body";
  enabled?: boolean;
}

/**
 * React / Vite equivalent of Next.js `<Script strategy="afterInteractive">`
 * Injects external scripts immediately after initial hydration & first paint frame
 * with singleton ID deduplication (zero duplicate script conflict across SPA routes).
 */
export const AfterInteractiveScript: React.FC<AfterInteractiveScriptProps> = ({
  id,
  src,
  inlineCode,
  dataCfAsync,
  crossOrigin,
  target = "head",
  enabled = true,
}) => {
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof document === "undefined") {
      return;
    }
    if (document.getElementById(id)) {
      return;
    }

    let cancelled = false;
    let frameId = 0;

    const inject = () => {
      if (cancelled || document.getElementById(id)) return;
      const script = document.createElement("script");
      script.id = id;
      script.type = "text/javascript";
      if (src) {
        script.async = true;
        script.src = src;
      }
      if (dataCfAsync) {
        script.setAttribute("data-cfasync", dataCfAsync);
      }
      if (crossOrigin) {
        script.crossOrigin = crossOrigin;
      }
      if (inlineCode) {
        script.text = inlineCode;
      }
      const mountNode = target === "body" ? document.body : document.head;
      mountNode?.appendChild(script);
    };

    const scheduleAfterPaint = () => {
      frameId = window.requestAnimationFrame(() => {
        inject();
      });
    };

    if (document.readyState === "complete" || document.readyState === "interactive") {
      scheduleAfterPaint();
    } else {
      window.addEventListener("DOMContentLoaded", scheduleAfterPaint, { once: true });
    }

    return () => {
      cancelled = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("DOMContentLoaded", scheduleAfterPaint);
    };
  }, [id, src, inlineCode, dataCfAsync, crossOrigin, target, enabled]);

  return null;
};

/**
 * Centralized Monetization & Analytics Loader
 * - Loads Adsterra Social Bar immediately (`afterInteractive` without 2000ms idle drop-off)
 * - Keeps Google AdSense Auto Ads optional via VITE_ENABLE_ADSENSE to avoid overlay conflicts
 */
export const ScriptLoader: React.FC = () => {
  const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  const enableAdSense = envMeta.VITE_ENABLE_ADSENSE === "true";

  return (
    <>
      {/* 1. Google Analytics 4 (afterInteractive) */}
      <AfterInteractiveScript
        id="gtag-script"
        src="https://www.googletagmanager.com/gtag/js?id=G-59JGW43VDT"
        target="head"
      />
      <AfterInteractiveScript
        id="gtag-init"
        inlineCode={`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-59JGW43VDT');
        `}
        target="head"
      />

      {/* 2. Optional AdSense */}
      <AfterInteractiveScript
        id="adsbygoogle-script"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseId}`}
        crossOrigin="anonymous"
        target="head"
        enabled={enableAdSense}
      />

      {/* 3. Adsterra Social Bar (afterInteractive, always active on client) */}
      <AfterInteractiveScript
        id="adsterra-socialbar-script"
        src={SITE_CONFIG.adsterraSocialBarSrc}
        dataCfAsync="false"
        target="body"
        enabled={Boolean(SITE_CONFIG.adsterraSocialBarSrc)}
      />
    </>
  );
};

