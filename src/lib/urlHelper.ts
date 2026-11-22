/**
 * Universal Custom-Domain-Safe Dynamic URL Resolver
 * Priority Chain:
 * 1. NEXT_PUBLIC_SITE_URL (if set in hosting dashboard)
 * 2. VITE_SITE_URL (if set in hosting dashboard)
 * 3. window.location.origin (automatic live custom domain detection in browser)
 * 4. "" (clean relative path fallback — ZERO hardcoded domains)
 */

const parseValidHttpOrigin = (raw?: string): string => {
  const cleaned = (raw || "").trim();
  if (!cleaned || cleaned.startsWith("MY_") || cleaned.startsWith("REPLACE_WITH_")) {
    return "";
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Ignore non-URL placeholder env values
  }
  return "";
};

export const getBaseUrl = (): string => {
  const metaEnv =
    typeof import.meta !== "undefined" && (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
      : {};

  for (const candidate of [metaEnv.NEXT_PUBLIC_SITE_URL, metaEnv.VITE_SITE_URL]) {
    const validOrigin = parseValidHttpOrigin(candidate);
    if (validOrigin) {
      return validOrigin;
    }
  }

  if (typeof window !== "undefined" && window.location && window.location.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }

  return "";
};

/**
 * Returns the clean hostname (e.g., "yourdomain.com" or "localhost:3000")
 * without protocol or trailing slash, dynamically derived from getBaseUrl().
 */
export const getSiteDomain = (): string => {
  const base = getBaseUrl();
  if (base) {
    try {
      return new URL(base).host;
    } catch {
      return base.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    }
  }
  if (typeof window !== "undefined" && window.location?.host) {
    return window.location.host;
  }
  return "";
};

/**
 * Builds a full canonical or asset URL dynamically from a relative path.
 * Falls back gracefully to a root-relative path if neither ENV nor window exists.
 */
export const getDynamicUrl = (path = "/"): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = getBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
};

/**
 * Resolves the API base URL dynamically without hardcoded hosts.
 */
export const getApiBaseUrl = (): string => {
  const metaEnv =
    typeof import.meta !== "undefined" && (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
      : {};

  const rawApi = (metaEnv.VITE_API_BASE_URL || metaEnv.NEXT_PUBLIC_API_BASE_URL || "").trim();
  if (rawApi && !rawApi.startsWith("REPLACE_WITH_")) {
    return rawApi.replace(/\/+$/, "");
  }

  const base = getBaseUrl();
  return base ? `${base}/api` : "/api";
};
