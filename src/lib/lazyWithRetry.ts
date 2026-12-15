import React from "react";

const RETRY_RELOAD_STORAGE_KEY = "barcoder_lazy_reload_ts";
const RELOAD_COOLDOWN_MS = 15000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "string"
      ? error
      : String(error || "");
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /error loading dynamically imported module/i.test(message) ||
    /Loading chunk \d+ failed/i.test(message)
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 3
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;
    const backoffMs = [250, 600, 1200];

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (!isDynamicImportError(err) || attempt === retries) {
          break;
        }
        await delay(backoffMs[attempt] ?? 1000);
      }
    }

    if (typeof window !== "undefined" && isDynamicImportError(lastError)) {
      try {
        const lastReloadRaw = window.sessionStorage.getItem(RETRY_RELOAD_STORAGE_KEY);
        const lastReloadTs = lastReloadRaw ? Number(lastReloadRaw) : 0;
        const now = Date.now();
        if (!Number.isFinite(lastReloadTs) || now - lastReloadTs > RELOAD_COOLDOWN_MS) {
          window.sessionStorage.setItem(RETRY_RELOAD_STORAGE_KEY, String(now));
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }

    throw lastError;
  });
}
