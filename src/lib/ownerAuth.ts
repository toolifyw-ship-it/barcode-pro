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

let inMemoryOwnerVerified = false;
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
  inMemoryOwnerVerified = false;
  scrubLegacyOwnerStorage();
  notifyListeners();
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
    scrubLegacyOwnerStorage();
    inMemoryOwnerVerified = true;
    notifyListeners();
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Secure verification requires HTTPS / Web Crypto support.",
    };
  }
}
