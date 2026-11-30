// ============================================================================
// OWNER SESSION & CRYPTOGRAPHIC VERIFICATION (IN-MEMORY ONLY)
// ============================================================================
// Security rules enforced:
// 1. Zero hardcoded PINs, passcodes, or tokens in client source code.
// 2. Passcode verification hashes input via Web Crypto SHA-256 and checks
//    against VITE_OWNER_PASSCODE_HASH configured in the hosting env dashboard.
// 3. Auth session lives strictly in memory (clears on refresh/tab close).
//    Never writes owner auth flags or credentials to localStorage/sessionStorage.
// ============================================================================

import { SITE_CONFIG } from "./siteConfig";

type SessionListener = (active: boolean) => void;

const LEGACY_LOCAL_KEYS = ["owner_access_sukanta"];
const LEGACY_SESSION_KEYS = ["barcoder_owner_auth"];
const OWNER_LOCKOUT_KEY = "barcoder_owner_lockout_until";
const OWNER_FAIL_COUNT_KEY = "barcoder_owner_fail_count";
const OWNER_IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const OWNER_LOCKOUT_DURATION_MS = 15 * 60 * 1000;

let inMemoryOwnerVerified = false;
let inMemoryFailCount = 0;
let inMemoryLockoutUntil = 0;
let idleTimerId: number | null = null;
const listeners = new Set<SessionListener>();

function scrubLegacyOwnerStorage(): void {
  if (typeof window === "undefined") return;
  try {
    LEGACY_LOCAL_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {}
  try {
    LEGACY_SESSION_KEYS.forEach((key) => window.sessionStorage.removeItem(key));
  } catch {}
}

// Clear any previously persisted owner flags on module load
scrubLegacyOwnerStorage();

function notifyListeners(): void {
  listeners.forEach((cb) => {
    try {
      cb(inMemoryOwnerVerified);
    } catch {}
  });
}

function clearIdleTimer(): void {
  if (idleTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(idleTimerId);
    idleTimerId = null;
  }
}

export function touchOwnerSession(): void {
  if (!inMemoryOwnerVerified || typeof window === "undefined") return;
  clearIdleTimer();
  idleTimerId = window.setTimeout(() => {
    lockOwnerSession();
  }, OWNER_IDLE_TIMEOUT_MS);
}

export function isOwnerSessionActive(): boolean {
  return inMemoryOwnerVerified;
}

export function subscribeOwnerSession(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function lockOwnerSession(): void {
  clearIdleTimer();
  inMemoryOwnerVerified = false;
  scrubLegacyOwnerStorage();
  notifyListeners();
}

// Automatically wipe owner clearance from memory on tab unload / incognito close
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    if (inMemoryOwnerVerified) {
      lockOwnerSession();
    }
  });
}

export function getOwnerFailAttempts(): number {
  let stored = 0;
  try {
    stored = Number(window.localStorage.getItem(OWNER_FAIL_COUNT_KEY) || "0") || 0;
  } catch {}
  return Math.max(inMemoryFailCount, stored);
}

export function getOwnerLockoutRemainingSeconds(): number {
  let storedUntil = 0;
  try {
    storedUntil = Number(window.localStorage.getItem(OWNER_LOCKOUT_KEY) || "0") || 0;
  } catch {}
  const effectiveUntil = Math.max(inMemoryLockoutUntil, storedUntil);
  const diff = effectiveUntil - Date.now();
  return diff > 0 ? Math.ceil(diff / 1000) : 0;
}

export function recordOwnerFailAttempt(): void {
  const nextCount = getOwnerFailAttempts() + 1;
  inMemoryFailCount = nextCount;
  try {
    window.localStorage.setItem(OWNER_FAIL_COUNT_KEY, String(nextCount));
  } catch {}
  if (nextCount >= 3) {
    const until = Date.now() + OWNER_LOCKOUT_DURATION_MS;
    inMemoryLockoutUntil = until;
    try {
      window.localStorage.setItem(OWNER_LOCKOUT_KEY, String(until));
    } catch {}
  }
}

export function clearOwnerFailAttempts(): void {
  inMemoryFailCount = 0;
  inMemoryLockoutUntil = 0;
  try {
    window.localStorage.removeItem(OWNER_FAIL_COUNT_KEY);
    window.localStorage.removeItem(OWNER_LOCKOUT_KEY);
  } catch {}
}

export function getExpectedOwnerHash(): string {
  const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  return (envMeta.VITE_OWNER_PASSCODE_HASH || "").trim().toLowerCase();
}

export function isOwnerVerificationConfigured(): boolean {
  const expected = getExpectedOwnerHash();
  return /^[a-f0-9]{64}$/.test(expected);
}

async function sha256Hex(value: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is unavailable in this browser context.");
  }
  const encoded = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export interface OwnerVerifyResult {
  ok: boolean;
  notConfigured?: boolean;
  error?: string;
}

export async function verifyOwnerCredentials(
  emailInput: string,
  passcodeInput: string
): Promise<OwnerVerifyResult> {
  const lockoutSec = getOwnerLockoutRemainingSeconds();
  if (lockoutSec > 0) {
    return {
      ok: false,
      error: `Terminal temporarily locked. Try again in ${Math.ceil(lockoutSec / 60)} minute(s).`,
    };
  }

  const expectedHash = getExpectedOwnerHash();
  if (!/^[a-f0-9]{64}$/.test(expectedHash)) {
    return {
      ok: false,
      notConfigured: true,
      error:
        "Owner verification hash is not configured. Set VITE_OWNER_PASSCODE_HASH (64-char SHA-256 hex) in your hosting environment variables.",
    };
  }

  const normalizedEmail = emailInput.trim().toLowerCase();
  const normalizedOwnerEmail = SITE_CONFIG.ownerEmail.trim().toLowerCase();
  const trimmedPasscode = passcodeInput.trim();

  if (!normalizedEmail || !trimmedPasscode || normalizedEmail !== normalizedOwnerEmail) {
    return { ok: false, error: "Invalid owner credentials." };
  }

  try {
    const inputHash = await sha256Hex(trimmedPasscode);
    if (!timingSafeHexEqual(inputHash, expectedHash)) {
      return { ok: false, error: "Invalid owner credentials." };
    }
    clearOwnerFailAttempts();
    scrubLegacyOwnerStorage();
    inMemoryOwnerVerified = true;
    touchOwnerSession();
    notifyListeners();
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Secure verification requires HTTPS / Web Crypto support.",
    };
  }
}
