// Lightweight route matcher kept separate from MultilingualSeoHub.tsx
// so the main studio bundle can lazy-load MultilingualSeoHub on demand.
export const USE_CASE_HUB_PATHS = new Set<string>([
  "/courier-logistics-barcode-labels",
  "/warehouse-inventory-audit-scanner",
  "/amazon-fba-fnsku-label-maker",
  "/gs1-supply-chain-labels",
  "/retail-mrp-sticker-generator",
  "/upi-qr-standee-generator",
  "/wifi-qr-card-generator",
  "/csv-mrp-barcode-label-generator",
  "/thermal-roll-barcode-label-pdf",
  "/4x6-shipping-label-generator",
  "/barcode-scan-verifier",
  "/jewelry-apparel-pharmacy-barcode-tags",
  "/csv-thermal-roll-mini-tag-batch-generator",
]);

export interface IndianLangFooterLink {
  path: string;
  hreflang: string;
  label: string;
}

export const INDIAN_LANG_FOOTER_LINKS: readonly IndianLangFooterLink[] = [
  { path: "/bn", hreflang: "bn-IN", label: "বাংলা" },
  { path: "/hi", hreflang: "hi-IN", label: "हिन्दी" },
  { path: "/ta", hreflang: "ta-IN", label: "தமிழ்" },
  { path: "/te", hreflang: "te-IN", label: "తెలుగు" },
  { path: "/mr", hreflang: "mr-IN", label: "मराठी" },
  { path: "/gu", hreflang: "gu-IN", label: "ગુજરાતી" },
  { path: "/kn", hreflang: "kn-IN", label: "ಕನ್ನಡ" },
  { path: "/ml", hreflang: "ml-IN", label: "മലയാളം" },
  { path: "/pa", hreflang: "pa-IN", label: "ਪੰਜਾਬੀ" },
  { path: "/or", hreflang: "or-IN", label: "ଓଡ଼ିଆ" },
  { path: "/as", hreflang: "as-IN", label: "অসমীয়া" },
  { path: "/ur", hreflang: "ur-IN", label: "اردو" },
];

export const INDIAN_LANG_PATHS = new Set<string>(INDIAN_LANG_FOOTER_LINKS.map((l) => l.path));

export function isMultilingualOrUseCasePath(path: string): boolean {
  const clean = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return USE_CASE_HUB_PATHS.has(clean) || INDIAN_LANG_PATHS.has(clean);
}
