import React, { useEffect, useRef, useState } from "react";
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

interface StoredConsentFlags {
  analytics: boolean;
  marketing: boolean;
}

function readConsentFlags(): StoredConsentFlags {
  if (typeof window === "undefined") {
    return { analytics: false, marketing: false };
  }
  try {
    const raw = localStorage.getItem("cookie_consent_preferences");
    if (!raw) return { analytics: false, marketing: false };
    const parsed = JSON.parse(raw) as { analytics?: boolean; marketing?: boolean };
    return {
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return { analytics: false, marketing: false };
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
 * Centralized Monetization & Consent Mode v2 Analytics Loader
 * - Initializes Google Consent Mode v2 defaults before gtag('config') so GA4 receives
 *   cookieless behavioral pings even prior to consent & upgrades seamlessly upon grant
 * - Syncs all 4 Consent Mode v2 signals (analytics_storage, ad_storage, ad_user_data, ad_personalization)
 * - Fires accurate SPA route page_view events without duplicating the initial mount hit
 */
export const ScriptLoader: React.FC<ScriptLoaderProps> = ({ currentPath }) => {
  const enableAdSense = SITE_CONFIG.enableAdSense;
  const gaMeasurementId = getActiveGaMeasurementId();
  const [consentFlags, setConsentFlags] = useState<StoredConsentFlags>(() => readConsentFlags());
  const lastTrackedPathRef = useRef<string | null>(null);

  const gaConfiguredRef = useRef<boolean>(consentFlags.analytics);

  useEffect(() => {
    const syncConsent = () => {
      const next = readConsentFlags();
      setConsentFlags(next);
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        const analyticsState = next.analytics ? "granted" : "denied";
        const adState = next.marketing ? "granted" : "denied";
        window.gtag("consent", "update", {
          analytics_storage: analyticsState,
          ad_storage: adState,
          ad_user_data: adState,
          ad_personalization: adState,
        });
        if (next.analytics) {
          if (!gaConfiguredRef.current && gaMeasurementId) {
            gaConfiguredRef.current = true;
            window.gtag("js", new Date());
            window.gtag("config", gaMeasurementId, {
              send_page_view: false,
              anonymize_ip: true,
            });
            window.gtag("event", "app_session_start", {
              launch_mode: detectLaunchMode(),
              device_platform: detectPlatform(),
            });
          }
          window.gtag("event", "page_view", {
            page_path: currentPath || window.location.pathname || "/",
            page_location: window.location.href,
            page_title: typeof document !== "undefined" ? document.title : undefined,
          });
        }
      }
    };

    window.addEventListener("barcoder:consent-updated", syncConsent);
    window.addEventListener("storage", syncConsent);
    return () => {
      window.removeEventListener("barcoder:consent-updated", syncConsent);
      window.removeEventListener("storage", syncConsent);
    };
  }, [currentPath, gaMeasurementId]);

  // Track subsequent SPA route navigations strictly when analytics consent is granted
  useEffect(() => {
    if (!gaMeasurementId || !currentPath) return;
    if (lastTrackedPathRef.current === null) {
      lastTrackedPathRef.current = currentPath;
      return;
    }
    if (lastTrackedPathRef.current === currentPath) return;
    lastTrackedPathRef.current = currentPath;

    if (consentFlags.analytics && typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: currentPath,
        page_location: window.location.href,
        page_title: typeof document !== "undefined" ? document.title : undefined,
      });
    }
  }, [gaMeasurementId, currentPath, consentFlags.analytics]);

  const gaEnabled = Boolean(gaMeasurementId);
  const analyticsAllowed = gaEnabled && consentFlags.analytics;
  const launchMode = detectLaunchMode();
  const devicePlatform = detectPlatform();
  const safeGaId = gaMeasurementId.replace(/'/g, "");
  const initialAnalyticsState = consentFlags.analytics ? "granted" : "denied";
  const initialAdState = consentFlags.marketing ? "granted" : "denied";

  return (
    <>
      {/* 1. Google Analytics 4 with Google Consent Mode v2 (Zero GA network/events when analytics consent is off) */}
      <AfterInteractiveScript
        id="gtag-init"
        inlineCode={`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'default', {
            analytics_storage: '${initialAnalyticsState}',
            ad_storage: '${initialAdState}',
            ad_user_data: '${initialAdState}',
            ad_personalization: '${initialAdState}',
            functionality_storage: 'granted',
            security_storage: 'granted',
            wait_for_update: 500
          });
          gtag('set', 'ads_data_redaction', true);
          gtag('set', 'url_passthrough', true);
          ${
            consentFlags.analytics
              ? `gtag('js', new Date());
          gtag('config', '${safeGaId}', {
            send_page_view: true,
            anonymize_ip: true
          });
          gtag('event', 'app_session_start', { launch_mode: '${launchMode}', device_platform: '${devicePlatform}' });`
              : ""
          }
        `}
        target="head"
        enabled={gaEnabled}
      />
      <AfterInteractiveScript
        id="gtag-script"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
        target="head"
        enabled={analyticsAllowed}
      />

      {/* 2. Google AdSense (coexists with Adsterra when VITE_ENABLE_ADSENSE="true") */}
      <AfterInteractiveScript
        id="adsbygoogle-script"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseId}`}
        crossOrigin="anonymous"
        target="head"
        enabled={enableAdSense}
      />

      {/* 3. Adsterra Social Bar (isolated singleton body injection) */}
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
