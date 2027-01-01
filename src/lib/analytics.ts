// ============================================================================
// REAL CLIENT-SIDE USAGE & MOBILE APP (PWA) TELEMETRY
// ============================================================================
// Rules enforced:
// 1. Zero fake metrics or fabricated customer counts.
// 2. Local telemetry tracks real actions inside this browser cleanly.
// 3. GA4 events fire strictly after Analytics cookie consent (window.gtag).
// ============================================================================

export type DevicePlatform = "android" | "ios" | "desktop";
export type AppLaunchMode = "standalone" | "browser";

export interface LocalUsageStats {
  barcodesGenerated: number;
  bulkBatchesExported: number;
  cameraScansCompleted: number;
  appInstallClicks: number;
  appInstalledAt: string | null;
  lastActiveAt: string | null;
  launchMode: AppLaunchMode;
  platform: DevicePlatform;
}

const STATS_STORAGE_KEY = "barcoderProUsageStats";
const LEGACY_GEN_COUNT_KEY = "barcoderProGenCount";
export const USAGE_UPDATED_EVENT = "barcoder:usage-updated";

let generationGaTimer: ReturnType<typeof setTimeout> | null = null;

export function detectPlatform(): DevicePlatform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = (navigator.userAgent || "").toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "desktop";
}

export function detectIsMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = (navigator.userAgent || "").toLowerCase();
  if (/android|iphone|ipad|ipod|mobile|opera mini|iemobile|wpdesktop/i.test(ua)) {
    return true;
  }
  return typeof window !== "undefined" && window.innerWidth < 768;
}

export function detectLaunchMode(): AppLaunchMode {
  if (typeof window === "undefined") return "browser";
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return isStandalone ? "standalone" : "browser";
}

export function getActiveGaMeasurementId(): string {
  const envMeta =
    typeof import.meta !== "undefined"
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {}
      : {};
  const rawGaId = (envMeta.VITE_GA_MEASUREMENT_ID || "").trim();
  return /^(G|GT|UA)-[A-Z0-9-]+$/i.test(rawGaId) ? rawGaId : "G-59JGW43VDT";
}

export function getLocalUsageStats(): LocalUsageStats {
  const platform = detectPlatform();
  const launchMode = detectLaunchMode();

  if (typeof window === "undefined") {
    return {
      barcodesGenerated: 0,
      bulkBatchesExported: 0,
      cameraScansCompleted: 0,
      appInstallClicks: 0,
      appInstalledAt: null,
      lastActiveAt: null,
      launchMode,
      platform,
    };
  }

  let legacyGen = 0;
  try {
    const parsedLegacy = parseInt(window.localStorage.getItem(LEGACY_GEN_COUNT_KEY) || "0", 10);
    if (Number.isFinite(parsedLegacy) && parsedLegacy > 0) {
      legacyGen = parsedLegacy;
    }
  } catch {}

  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalUsageStats>;
      return {
        barcodesGenerated: Math.max(
          legacyGen,
          typeof parsed.barcodesGenerated === "number" ? parsed.barcodesGenerated : 0
        ),
        bulkBatchesExported:
          typeof parsed.bulkBatchesExported === "number" ? parsed.bulkBatchesExported : 0,
        cameraScansCompleted:
          typeof parsed.cameraScansCompleted === "number" ? parsed.cameraScansCompleted : 0,
        appInstallClicks:
          typeof parsed.appInstallClicks === "number" ? parsed.appInstallClicks : 0,
        appInstalledAt: typeof parsed.appInstalledAt === "string" ? parsed.appInstalledAt : null,
        lastActiveAt: typeof parsed.lastActiveAt === "string" ? parsed.lastActiveAt : null,
        launchMode,
        platform,
      };
    }
  } catch {}

  return {
    barcodesGenerated: legacyGen,
    bulkBatchesExported: 0,
    cameraScansCompleted: 0,
    appInstallClicks: 0,
    appInstalledAt: null,
    lastActiveAt: null,
    launchMode,
    platform,
  };
}

function updateLocalStats(updater: (current: LocalUsageStats) => LocalUsageStats): void {
  if (typeof window === "undefined") return;
  try {
    const next = updater(getLocalUsageStats());
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(USAGE_UPDATED_EVENT, { detail: next }));
  } catch {}
}

export function isAnalyticsConsented(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem("cookie_consent_preferences");
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

export function trackAppEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined" || !isAnalyticsConsented()) return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        launch_mode: detectLaunchMode(),
        device_platform: detectPlatform(),
        ...params,
      });
    }
  } catch {}
}

export function recordBarcodeGeneration(symbology: string): void {
  updateLocalStats((curr) => ({
    ...curr,
    barcodesGenerated: curr.barcodesGenerated + 1,
    lastActiveAt: new Date().toISOString(),
  }));

  if (generationGaTimer) {
    clearTimeout(generationGaTimer);
  }
  generationGaTimer = setTimeout(() => {
    trackAppEvent("barcode_generated", { symbology });
  }, 1500);
}

export function recordBulkExport(
  format: "zip" | "csv" | "xlsx" | "svg_zip" | "pdf_booklet",
  itemCount: number
): void {
  updateLocalStats((curr) => ({
    ...curr,
    bulkBatchesExported: curr.bulkBatchesExported + 1,
    lastActiveAt: new Date().toISOString(),
  }));
  trackAppEvent("bulk_barcode_exported", {
    export_format: format,
    item_count: itemCount,
  });
}

export function recordCameraScan(format: string): void {
  updateLocalStats((curr) => ({
    ...curr,
    cameraScansCompleted: curr.cameraScansCompleted + 1,
    lastActiveAt: new Date().toISOString(),
  }));
  trackAppEvent("camera_barcode_scanned", {
    decoded_format: format,
  });
}

export function recordInstallPromptClick(source: "banner" | "header", nativePrompt: boolean): void {
  updateLocalStats((curr) => ({
    ...curr,
    appInstallClicks: curr.appInstallClicks + 1,
    lastActiveAt: new Date().toISOString(),
  }));
  trackAppEvent("pwa_install_clicked", {
    install_source: source,
    native_prompt_available: nativePrompt,
  });
}

export function recordAppInstalled(): void {
  updateLocalStats((curr) => ({
    ...curr,
    appInstalledAt: curr.appInstalledAt || new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  }));
  trackAppEvent("pwa_installed", {
    installed_platform: detectPlatform(),
  });
}
