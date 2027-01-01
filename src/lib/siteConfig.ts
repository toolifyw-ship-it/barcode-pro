// ============================================================================
// SINGLE OWNER SITE_CONFIG - 50+ PRODUCTION SITES SCALING ARCHITECTURE
// ============================================================================
// CRITICAL SAFETY RULES:
// 1. NEVER hardcode live secret keys or FREE_DOMAIN strings in code.
// 2. Domain & API URLs resolve dynamically via getBaseUrl() / getSiteDomain().
// 3. Backend HMAC must verify, frontend never sets isPaidVerified=true.
// 4. Default income model identifier is "adsense_only" (legacy label for
//    ad-supported mode, kept for OwnerDashboard compatibility). BarcoderPro
//    runs a dual Adsterra + Google AdSense configuration controlled via
//    VITE_ENABLE_ADSENSE, VITE_ADSTERRA_SOCIAL_BAR_SRC, and VITE_ADSTERRA_DIRECT_LINK.
// ============================================================================

import { getSiteDomain, getApiBaseUrl } from "./urlHelper";

export interface PricingTier {
  id: "free";
  name: string;
  badge: string;
  priceMonthly: number;
  priceYearly: number;
  status: "active";
  description: string;
  features: string[];
}

export interface SiteConfig {
  siteName: string;
  domain: string;
  /** Ad-supported revenue mode; dual Adsterra + AdSense coexistence is controlled via enableAdSense & Adsterra env vars. */
  incomeModel: "adsense_only";
  /** Enables Google AdSense script loading alongside Adsterra when VITE_ENABLE_ADSENSE="true". */
  enableAdSense: boolean;
  adsenseId: string;
  adsterraSocialBarSrc: string;
  adsterraDirectLink: string;
  apiEndpoint: string;
  supportEmail: string;
  grievanceName: string;
  grievanceAddress: string;
  isolationPrefix: string;
  ownerWhatsApp: string;
  pricing: {
    currencySymbol: string;
    gstNote: string;
    sacCode: string;
    tiers: PricingTier[];
  };
  version: string;
}

const resolvedDomain = getSiteDomain();
const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const DEFAULT_ADSTERRA_SOCIAL_BAR_SRC =
  "https://pl31448936.profitableratecpmnetwork.com/85/1f/b8/851fb8794f404a907d4cce667d40fc8b.js";

function sanitizeAdUrl(raw: string | undefined, fallback = ""): string {
  const value = raw?.trim() || "";
  if (!value || value.startsWith("VITE_")) return fallback;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return fallback;
    return parsed.toString();
  } catch {
    return fallback;
  }
}

export function formatInrPrice(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

// Initialized dynamically at runtime — zero hardcoded domains or global window leaks
export const SITE_CONFIG: SiteConfig = {
  siteName: "BarcoderPro",
  domain: resolvedDomain || "current-host",
  incomeModel: "adsense_only",
  enableAdSense: envMeta.VITE_ENABLE_ADSENSE !== "false",
  adsenseId: "ca-pub-2742120971645455",
  adsterraSocialBarSrc: sanitizeAdUrl(
    envMeta.VITE_ADSTERRA_SOCIAL_BAR_SRC,
    DEFAULT_ADSTERRA_SOCIAL_BAR_SRC
  ),
  adsterraDirectLink: sanitizeAdUrl(envMeta.VITE_ADSTERRA_DIRECT_LINK, ""),
  apiEndpoint: getApiBaseUrl(),
  supportEmail: envMeta.VITE_SUPPORT_EMAIL?.trim() || "",
  grievanceName: "Sukanta Singha",
  grievanceAddress: "Berhampore, West Bengal, India",
  isolationPrefix: "barcoderpro_v1_",
  ownerWhatsApp: envMeta.VITE_OWNER_WHATSAPP?.trim() || "",
  pricing: {
    currencySymbol: "₹",
    gstNote: "Free Forever, Supported by Ads (No paid plans or billing)",
    sacCode: "Ads-Only Free Forever",
    tiers: [
      {
        id: "free",
        name: "Free Forever (Supported by Ads)",
        badge: "Free Forever",
        priceMonthly: 0,
        priceYearly: 0,
        status: "active",
        description: "All barcode, QR, bulk, and A4 print tools are Free Forever, supported by ads.",
        features: [
          "All 18+ Barcode Symbologies (Code 128, EAN-13, UPC-A, QR)",
          "High-Resolution PNG & Vector SVG Export",
          "Bulk CSV / Excel Batch Generator (Free Browser Session)",
          "A4 Sheet Label Wizard & Live Camera Scanner",
          "Zero paid plans, subscriptions, or watermarks"
        ]
      }
    ]
  },
  version: "2026.billion.final.v2"
};
