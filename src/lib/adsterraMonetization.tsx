import React from "react";
import { SITE_CONFIG } from "./siteConfig";
import { isOwnerSessionActive } from "./ownerAuth";

export const ADSTERRA_DIRECT_LINK_STORAGE_KEY = "barcoder_adsterra_direct_link";
export const ADSTERRA_EXTRA_BANNERS_STORAGE_KEY = "barcoder_enable_extra_banners";
export const ADSTERRA_BANNERS_EVENT = "barcoder-adsterra-banners-changed";
const DIRECT_LINK_COOLDOWN_KEY = "barcoder_direct_link_last_ts";
const DIRECT_LINK_DOWNLOAD_COUNT_KEY = "barcoder_direct_link_dl_count";
const DIRECT_LINK_COOLDOWN_MS = 10 * 60 * 1000; // 10-minute gentle cooldown to keep repeat use comfortable

const APPROVED_MONETIZATION_HOST_SUFFIXES = [
  "profitableratecpmnetwork.com",
  "profitablecpmrate.com",
  "highrevenueformat.com",
  "alwingulla.com",
  "tsyndicate.com",
];

export function isApprovedDirectLinkUrl(rawUrl: string): boolean {
  const candidate = rawUrl.trim();
  if (!candidate) return false;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return APPROVED_MONETIZATION_HOST_SUFFIXES.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`)
    );
  } catch {
    return false;
  }
}

/**
 * Checks whether display banners (728x90, 320x50, 300x250, Native) are enabled.
 * Defaults to TRUE so all Adsterra ads display immediately out-of-the-box like before,
 * unless the verified Owner explicitly sets "false" in Owner Dashboard.
 */
export function areExtraBannersEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(ADSTERRA_EXTRA_BANNERS_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

export function setExtraBannersEnabled(enabled: boolean): void {
  if (typeof window === "undefined" || !isOwnerSessionActive()) return;
  try {
    localStorage.setItem(ADSTERRA_EXTRA_BANNERS_STORAGE_KEY, enabled ? "true" : "false");
    window.dispatchEvent(new CustomEvent(ADSTERRA_BANNERS_EVENT, { detail: enabled }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Only returns true during SSR (when `window` is undefined).
 * Never blocks preview iframes or Owner browsers so you can always see and verify live ads.
 */
export function isAdsterraProtectedSession(): boolean {
  return typeof window === "undefined";
}

/**
 * Resolves the active Adsterra Direct Link URL dynamically:
 * 1. Approved Adsterra domain override in localStorage (blocks malicious third-party hijacking)
 * 2. Vercel / Netlify VITE_ADSTERRA_DIRECT_LINK environment variable (via SITE_CONFIG)
 */
export function getAdsterraDirectLinkUrl(): string {
  if (typeof window === "undefined") return SITE_CONFIG.adsterraDirectLink || "";

  let localCandidate = "";
  try {
    localCandidate = localStorage.getItem(ADSTERRA_DIRECT_LINK_STORAGE_KEY)?.trim() || "";
  } catch {
    localCandidate = "";
  }

  if (localCandidate && isApprovedDirectLinkUrl(localCandidate)) {
    return localCandidate;
  }

  const envCandidate = SITE_CONFIG.adsterraDirectLink?.trim() || "";
  if (envCandidate && /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(envCandidate)) {
    return envCandidate;
  }

  return "";
}

/**
 * Triggers the Adsterra Direct Link on high-intent Download clicks via a native
 * <a target="_blank" rel="noopener noreferrer sponsored"> anchor click without
 * blocking or delaying the user's PNG/SVG/PDF/ZIP barcode download.
 */
export function triggerAdsterraDirectLink(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (isOwnerSessionActive()) return;

  const directUrl = getAdsterraDirectLinkUrl();
  if (!directUrl) return;

  try {
    const dlCount = Number(sessionStorage.getItem(DIRECT_LINK_DOWNLOAD_COUNT_KEY) || "0") + 1;
    sessionStorage.setItem(DIRECT_LINK_DOWNLOAD_COUNT_KEY, String(dlCount));
    // Always let a visitor's first download complete with zero redirect interruption
    if (dlCount <= 1) {
      return;
    }

    const now = Date.now();
    const lastTriggered = Number(sessionStorage.getItem(DIRECT_LINK_COOLDOWN_KEY) || "0");
    if (now - lastTriggered < DIRECT_LINK_COOLDOWN_MS) {
      return;
    }
    sessionStorage.setItem(DIRECT_LINK_COOLDOWN_KEY, String(now));
  } catch {
    // Proceed cleanly if sessionStorage is restricted
  }

  try {
    const anchor = document.createElement("a");
    anchor.href = directUrl;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer sponsored";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } catch {
    // Never interrupt barcode download
  }
}

/**
 * Zero-layout-impact Direct Link wrapper (`display: contents`).
 * Wraps any existing Download PNG / ZIP / PDF button without altering a single pixel
 * of CSS grid, flexbox, spacing, colors, or mobile/tablet/desktop layout.
 */
export const AdsterraDirectLinkWrapper: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const directUrl = typeof window !== "undefined" ? getAdsterraDirectLinkUrl() : "";

  return (
    <span
      className="contents"
      data-monetization-link={directUrl ? "active" : "standby"}
      onClickCapture={(e) => {
        if (e.isTrusted) {
          triggerAdsterraDirectLink();
        }
      }}
    >
      {children}
    </span>
  );
};
