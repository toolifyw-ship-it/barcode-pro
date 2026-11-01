// ============================================================================
// SINGLE OWNER SITE_CONFIG - 50+ PRODUCTION SITES SCALING ARCHITECTURE
// ============================================================================
// CRITICAL SAFETY RULES:
// 1. NEVER hardcode live secret keys or FREE_DOMAIN strings in code.
// 2. Domain & API URLs resolve dynamically via getBaseUrl() / getSiteDomain().
// 3. Backend HMAC must verify, frontend never sets isPaidVerified=true.
// 4. Default income model for BarcoderPro is "adsense_only".
// ============================================================================

import { getSiteDomain, getApiBaseUrl } from "./urlHelper";

export interface PlanConfig {
  limit?: number;
  days?: number;
  price?: number;
  GST?: string;
}

export interface SiteConfig {
  siteName: string;
  domain: string;
  incomeModel: "adsense_only" | "subscription_only" | "hybrid";
  adsenseId: string;
  adsterraSocialBarSrc: string;
  adsterraDirectLink: string;
  razorpayKey: string;
  apiEndpoint: string;
  supportEmail: string;
  grievanceName: string;
  grievanceAddress: string;
  isolationPrefix: string;
  ownerWhatsApp: string;
  ownerEmail: string;
  plans: {
    free_7: { limit: number; days: number };
    free_15: { limit: number; days: number };
    monthly: { price: number; GST: string };
    yearly: { price: number };
  };
  version: string;
}

declare global {
  interface Window {
    SITE_CONFIG: SiteConfig;
  }
}

const resolvedDomain = getSiteDomain();
const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

// Initialized dynamically at runtime — zero hardcoded domains
export const SITE_CONFIG: SiteConfig = {
  siteName: "BarcoderPro",
  domain: resolvedDomain || "current-host",
  incomeModel: "adsense_only",
  adsenseId: "ca-pub-2742120971645455",
  adsterraSocialBarSrc:
    envMeta.VITE_ADSTERRA_SOCIAL_BAR_SRC?.trim() ||
    "https://pl31448936.profitableratecpmnetwork.com/85/1f/b8/851fb8794f404a907d4cce667d40fc8b.js",
  adsterraDirectLink: envMeta.VITE_ADSTERRA_DIRECT_LINK?.trim() || "",
  razorpayKey: "REPLACE_WITH_ENV_KEY",
  apiEndpoint: getApiBaseUrl(),
  supportEmail: "sukanta.singha786@gmail.com",
  grievanceName: "Sukanta Singha",
  grievanceAddress: "Berhampore Town, WB 742101, IN",
  isolationPrefix: "barcoderpro_v1_",
  ownerWhatsApp: "+91-XXXXXXXXXX",
  ownerEmail: "sukanta.singha786@gmail.com",
  plans: {
    free_7: { limit: 5, days: 7 },
    free_15: { limit: 10, days: 15 },
    monthly: { price: 999, GST: "CGST 9%+SGST 9% SAC 998313" },
    yearly: { price: 9999 }
  },
  version: "2026.billion.final.v2"
};

if (typeof window !== "undefined") {
  window.SITE_CONFIG = SITE_CONFIG;
}
