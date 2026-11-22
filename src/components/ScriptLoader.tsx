import React, { useEffect, useState } from "react";
import { SITE_CONFIG } from "../lib/siteConfig";
import { detectLaunchMode, detectPlatform, getActiveGaMeasurementId } from "../lib/analytics";

interface AfterInteractiveScriptProps {
  id: string;
  src?: string;
  inlineCode?: string;
  dataCfAsync?: string;
  crossOrigin?: "anonymous" | "use-credentials";
  target?: "head" | "body";
  enabled?: boolean;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function readAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("cookie_consent_preferences");
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return Boolean(parsed.analytics);
  } catch {
    return false;
  }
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

interface ScriptLoaderProps {
  currentPath?: string;
}

/**
 * Centralized Monetization & Consent-Gated Analytics Loader
 * - GA4 loads only after explicit user Analytics cookie consent + fires SPA route page_views
 * - Supports VITE_GA_MEASUREMENT_ID env var override without code edits
 * - Keeps Google AdSense optional via VITE_ENABLE_ADSENSE
 */
export const ScriptLoader: React.FC<ScriptLoaderProps> = ({ currentPath }) => {
  const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  const enableAdSense = envMeta.VITE_ENABLE_ADSENSE === "true";
  const gaMeasurementId = getActiveGaMeasurementId();
  const [analyticsConsented, setAnalyticsConsented] = useState<boolean>(() => readAnalyticsConsent());

  useEffect(() => {
    const syncConsent = () => {
      const granted = readAnalyticsConsent();
      setAnalyticsConsented(granted);
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("consent", "update", {
          analytics_storage: granted ? "granted" : "denied",
        });
      }
    };

    window.addEventListener("barcoder:consent-updated", syncConsent);
    window.addEventListener("storage", syncConsent);
    return () => {
      window.removeEventListener("barcoder:consent-updated", syncConsent);
      window.removeEventListener("storage", syncConsent);
    };
  }, []);

  // Track SPA route navigation page_views once Analytics consent is granted
  useEffect(() => {
    if (!analyticsConsented || !gaMeasurementId || !currentPath) return;
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("config", gaMeasurementId, {
        page_path: currentPath,
        page_title: typeof document !== "undefined" ? document.title : undefined,
      });
    }
  }, [analyticsConsented, gaMeasurementId, currentPath]);

  const gaEnabled = Boolean(gaMeasurementId) && analyticsConsented;
  const launchMode = detectLaunchMode();
  const devicePlatform = detectPlatform();

  return (
    <>
      {/* 1. Google Analytics 4 (Consent-Gated afterInteractive + SPA route & PWA tracking) */}
      <AfterInteractiveScript
        id="gtag-script"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
        target="head"
        enabled={gaEnabled}
      />
      <AfterInteractiveScript
        id="gtag-init"
        inlineCode={`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${gaMeasurementId.replace(/'/g, "")}', { send_page_view: true });
          gtag('event', 'app_session_start', { launch_mode: '${launchMode}', device_platform: '${devicePlatform}' });
        `}
        target="head"
        enabled={gaEnabled}
      />

      {/* 2. Optional AdSense */}
      <AfterInteractiveScript
        id="adsbygoogle-script"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseId}`}
        crossOrigin="anonymous"
        target="head"
        enabled={enableAdSense}
      />

      {/* 3. Adsterra Social Bar */}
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
