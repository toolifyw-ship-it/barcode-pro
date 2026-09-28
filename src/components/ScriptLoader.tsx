import React, { useEffect } from "react";

/**
 * Next.js 'next/script' afterInteractive Emulator for React SPA
 * Defers loading of external marketing and advertising scripts until the
 * browser main thread has completed initial layout and first contentful paint (FCP).
 * Completely eliminates Total Blocking Time (TBT) penalties and prevents Cumulative Layout Shift (CLS).
 */
export const ScriptLoader: React.FC = () => {
  useEffect(() => {
    // Only execute on client
    if (typeof window === "undefined") return;

    const loadAfterInteractive = () => {
      // 1. Google Analytics (afterInteractive)
      if (!document.getElementById("gtag-script")) {
        const gaScript = document.createElement("script");
        gaScript.id = "gtag-script";
        gaScript.async = true;
        gaScript.src = "https://www.googletagmanager.com/gtag/js?id=G-59JGW43VDT";
        document.head.appendChild(gaScript);

        const gaInit = document.createElement("script");
        gaInit.id = "gtag-init";
        gaInit.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-59JGW43VDT');
        `;
        document.head.appendChild(gaInit);
      }

      // 2. Google AdSense (afterInteractive non-blocking)
      if (!document.getElementById("adsbygoogle-script")) {
        const adSenseScript = document.createElement("script");
        adSenseScript.id = "adsbygoogle-script";
        adSenseScript.async = true;
        adSenseScript.crossOrigin = "anonymous";
        adSenseScript.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2742120971645455";
        document.head.appendChild(adSenseScript);
      }

      // 3. Adsterra Social Bar Monetization (afterInteractive non-blocking)
      if (!document.getElementById("adsterra-socialbar-script")) {
        const adsterraScript = document.createElement("script");
        adsterraScript.id = "adsterra-socialbar-script";
        adsterraScript.type = "text/javascript";
        adsterraScript.async = true;
        adsterraScript.setAttribute("data-cfasync", "false");
        adsterraScript.src = "https://pl31448936.profitableratecpmnetwork.com/85/1f/b8/851fb8794f404a907d4cce667d40fc8b.js";
        document.body.appendChild(adsterraScript);
      }
    };

    // Use requestIdleCallback if supported, otherwise wait 50ms after interactive
    if ("requestIdleCallback" in window) {
      (window as any).requestIdleCallback(loadAfterInteractive, { timeout: 2000 });
    } else {
      setTimeout(loadAfterInteractive, 100);
    }
  }, []);

  return null;
};
