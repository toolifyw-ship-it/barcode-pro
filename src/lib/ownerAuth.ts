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

// Automatically wipe owner clearance from memory on tab unload / incognito close or extended hide
if (typeof window !== "undefined") {
  const wipeSession = () => {
    if (inMemoryOwnerVerified) {
      lockOwnerSession();
    }
  };
  window.addEventListener("pagehide", wipeSession);
  window.addEventListener("beforeunload", wipeSession);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && inMemoryOwnerVerified) {
      // Tighten idle lock to 2 minutes whenever owner switches tabs or minimizes browser
      clearIdleTimer();
      idleTimerId = window.setTimeout(() => {
        lockOwnerSession();
      }, 2 * 60 * 1000);
    } else if (document.visibilityState === "visible" && inMemoryOwnerVerified) {
      touchOwnerSession();
    }
  });
}

export function requireOwnerSession(): boolean {
  if (!inMemoryOwnerVerified) return false;
  touchOwnerSession();
  return true;
}

export async function purgeAllLocalSessionData(): Promise<void> {
  lockOwnerSession();
  if (typeof window === "undefined") return;

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (
        k.startsWith("barcoder") ||
        k.startsWith("_backup_") ||
        k.startsWith("_latest_backup_") ||
        k.startsWith("_manifest_backups_") ||
        k.startsWith("seo_") ||
        k === "daily_streak_ist" ||
        k === "last_visit_ist_date" ||
        k === "last_visit_timestamp" ||
        k === "real_search_count" ||
        k === "real_reel_plays" ||
        k === "real_hook_copies" ||
        k === "owner_access_sukanta"
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {}

  try {
    window.sessionStorage.clear();
  } catch {}

  try {
    if (window.indexedDB && typeof window.indexedDB.deleteDatabase === "function") {
      await new Promise<void>((resolve) => {
        const req = window.indexedDB.deleteDatabase("BarcoderPro_SafetyDB");
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
        req.onblocked = () => resolve();
      });
    }
  } catch {}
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

const PBKDF2_HASH_PATTERN = /^pbkdf2\$sha256\$(\d+)\$([a-f0-9]{16,64})\$([a-f0-9]{64})$/;
const LEGACY_SHA256_PATTERN = /^[a-f0-9]{64}$/;
const MIGRATED_OWNER_EMAIL_HASH = "44107b10e452ad890908100db8155b62c424312b40dc2551c5b0156cb349dd26";

export function getExpectedOwnerEmailHash(): string {
  const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  const envEmailHash = (envMeta.VITE_OWNER_EMAIL_HASH || "").trim().toLowerCase();
  if (LEGACY_SHA256_PATTERN.test(envEmailHash)) {
    return envEmailHash;
  }
  return MIGRATED_OWNER_EMAIL_HASH;
}

export function isOwnerVerificationConfigured(): boolean {
  const expected = getExpectedOwnerHash();
  return PBKDF2_HASH_PATTERN.test(expected) || LEGACY_SHA256_PATTERN.test(expected);
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(hex.length / 2);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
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

async function pbkdf2Sha256Hex(value: string, saltHex: string, iterations: number): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is unavailable in this browser context.");
  }
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(value),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(saltHex),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(derivedBits))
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
  const pbkdf2Match = expectedHash.match(PBKDF2_HASH_PATTERN);
  const isLegacySha256 = LEGACY_SHA256_PATTERN.test(expectedHash);

  if (!pbkdf2Match && !isLegacySha256) {
    return {
      ok: false,
      notConfigured: true,
      error:
        "Owner verification hash is not configured. Set VITE_OWNER_PASSCODE_HASH (PBKDF2 or 64-char SHA-256 hex) in your hosting environment variables.",
    };
  }

  const normalizedEmail = emailInput.trim().toLowerCase();
  const trimmedPasscode = passcodeInput.trim();

  if (!normalizedEmail || !trimmedPasscode) {
    return { ok: false, error: "Invalid owner credentials." };
  }

  try {
    const inputEmailHash = await sha256Hex(normalizedEmail);
    const emailValid = timingSafeHexEqual(inputEmailHash, getExpectedOwnerEmailHash());

    let valid = false;
    if (pbkdf2Match) {
      const iterations = Math.min(Math.max(parseInt(pbkdf2Match[1], 10) || 100000, 50000), 1000000);
      const saltHex = pbkdf2Match[2];
      const targetHex = pbkdf2Match[3];
      const computedHex = await pbkdf2Sha256Hex(trimmedPasscode, saltHex, iterations);
      valid = timingSafeHexEqual(computedHex, targetHex);
    } else {
      const inputHash = await sha256Hex(trimmedPasscode);
      valid = timingSafeHexEqual(inputHash, expectedHash);
    }

    if (!emailValid || !valid) {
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
