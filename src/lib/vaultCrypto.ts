// ============================================================================
// CLIENT-SIDE SUBTLECRYPTO VAULT ENCRYPTION (PBKDF2-SHA256 + AES-256-GCM)
// ============================================================================
// Security invariants:
// 1. 100% browser-only execution via window.crypto.subtle (zero network calls).
// 2. Password is never stored in localStorage, sessionStorage, cookies, or URL.
// 3. Derived CryptoKey is non-extractable and lives strictly in JS memory.
// 4. Every write generates a fresh 96-bit random IV; every password setup uses
//    a fresh 128-bit random salt and 310,000 PBKDF2-HMAC-SHA256 iterations.
// ============================================================================

import type { SavedBarcodeProject } from "../components/ProjectsDashboard";

export const VAULT_STORAGE_KEY = "barcoderProVaultEncrypted";
export const LEGACY_PLAINTEXT_STORAGE_KEY = "barcoderProSavedProjects";

const PBKDF2_ITERATIONS = 310_000;
const SALT_BYTE_LENGTH = 16;
const IV_BYTE_LENGTH = 12;

export interface EncryptedVaultEnvelope {
  v: 1;
  alg: "AES-GCM";
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  itemCount: number;
  updatedAt: number;
}

export interface VaultCryptoSession {
  key: CryptoKey;
  saltBase64: string;
}

export function isSubtleCryptoAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.crypto !== "undefined" &&
    typeof window.crypto.subtle !== "undefined" &&
    typeof window.crypto.getRandomValues === "function"
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...Array.from(chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const bytes = new Uint8Array(buffer);
  window.crypto.getRandomValues(bytes);
  return bytes;
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations = PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  if (!isSubtleCryptoAvailable()) {
    throw new Error("Web Crypto SubtleCrypto API requires HTTPS or localhost.");
  }

  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    {
      name: "AES-GCM",
      length: 256,
    },
    false, // Non-extractable key stays locked in browser memory
    ["encrypt", "decrypt"]
  );
}

export function readEncryptedVaultEnvelope(): EncryptedVaultEnvelope | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EncryptedVaultEnvelope>;
    if (
      parsed &&
      parsed.v === 1 &&
      parsed.alg === "AES-GCM" &&
      typeof parsed.salt === "string" &&
      typeof parsed.iv === "string" &&
      typeof parsed.ciphertext === "string"
    ) {
      return {
        v: 1,
        alg: "AES-GCM",
        kdf: "PBKDF2-SHA256",
        iterations:
          typeof parsed.iterations === "number" && parsed.iterations >= 100_000
            ? parsed.iterations
            : PBKDF2_ITERATIONS,
        salt: parsed.salt,
        iv: parsed.iv,
        ciphertext: parsed.ciphertext,
        itemCount: typeof parsed.itemCount === "number" ? parsed.itemCount : 0,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function hasEncryptedVault(): boolean {
  return readEncryptedVaultEnvelope() !== null;
}

export function clearEncryptedVault(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(VAULT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_PLAINTEXT_STORAGE_KEY);
  } catch {}
}

export function exportEncryptedVaultRawJson(): string | null {
  const envelope = readEncryptedVaultEnvelope();
  if (!envelope) return null;
  return JSON.stringify(
    {
      app: "Barcoder Pro",
      format: "encrypted-vault-v1",
      exportedAt: new Date().toISOString(),
      envelope,
    },
    null,
    2
  );
}

export async function saveProjectsWithSession(
  projects: SavedBarcodeProject[],
  session: VaultCryptoSession
): Promise<EncryptedVaultEnvelope> {
  if (!isSubtleCryptoAvailable()) {
    throw new Error("Web Crypto SubtleCrypto API is unavailable.");
  }

  const iv = randomBytes(IV_BYTE_LENGTH);
  const plaintext = new TextEncoder().encode(JSON.stringify(projects));
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
    },
    session.key,
    plaintext
  );

  const envelope: EncryptedVaultEnvelope = {
    v: 1,
    alg: "AES-GCM",
    kdf: "PBKDF2-SHA256",
    iterations: PBKDF2_ITERATIONS,
    salt: session.saltBase64,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    itemCount: projects.length,
    updatedAt: Date.now(),
  };

  window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
  window.localStorage.removeItem(LEGACY_PLAINTEXT_STORAGE_KEY);
  return envelope;
}

export async function enableAndEncryptVault(
  projects: SavedBarcodeProject[],
  password: string
): Promise<{ session: VaultCryptoSession; envelope: EncryptedVaultEnvelope }> {
  const trimmed = password.trim();
  if (trimmed.length < 4) {
    throw new Error("Password must be at least 4 characters long.");
  }

  const salt = randomBytes(SALT_BYTE_LENGTH);
  const key = await deriveAesKey(trimmed, salt, PBKDF2_ITERATIONS);
  const session: VaultCryptoSession = {
    key,
    saltBase64: bytesToBase64(salt),
  };

  const envelope = await saveProjectsWithSession(projects, session);
  return { session, envelope };
}

export async function unlockEncryptedVault(
  password: string
): Promise<{ projects: SavedBarcodeProject[]; session: VaultCryptoSession; envelope: EncryptedVaultEnvelope }> {
  const envelope = readEncryptedVaultEnvelope();
  if (!envelope) {
    throw new Error("No encrypted vault found on this browser.");
  }

  const trimmed = password.trim();
  if (!trimmed) {
    throw new Error("Please enter your vault password.");
  }

  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  const key = await deriveAesKey(trimmed, salt, envelope.iterations);

  try {
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv,
      },
      key,
      ciphertext
    );

    const decoded = new TextDecoder().decode(decryptedBuffer);
    const parsed = JSON.parse(decoded);
    if (!Array.isArray(parsed)) {
      throw new Error("Decrypted vault data is invalid.");
    }

    // Ensure plaintext legacy key never coexists with an encrypted vault
    window.localStorage.removeItem(LEGACY_PLAINTEXT_STORAGE_KEY);

    return {
      projects: parsed as SavedBarcodeProject[],
      session: {
        key,
        saltBase64: envelope.salt,
      },
      envelope,
    };
  } catch {
    throw new Error("Incorrect vault password or corrupted encrypted data.");
  }
}

export async function changeVaultPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ projects: SavedBarcodeProject[]; session: VaultCryptoSession; envelope: EncryptedVaultEnvelope }> {
  if (newPassword.trim().length < 4) {
    throw new Error("New password must be at least 4 characters long.");
  }
  const unlocked = await unlockEncryptedVault(currentPassword);
  const enabled = await enableAndEncryptVault(unlocked.projects, newPassword);
  return {
    projects: unlocked.projects,
    session: enabled.session,
    envelope: enabled.envelope,
  };
}

export async function disableVaultEncryption(password: string): Promise<SavedBarcodeProject[]> {
  const unlocked = await unlockEncryptedVault(password);
  window.localStorage.setItem(LEGACY_PLAINTEXT_STORAGE_KEY, JSON.stringify(unlocked.projects));
  window.localStorage.removeItem(VAULT_STORAGE_KEY);
  return unlocked.projects;
}

export function evaluatePasswordStrength(password: string): {
  label: "Too Short" | "Weak" | "Fair" | "Strong";
  score: number;
} {
  if (password.length < 4) return { label: "Too Short", score: 1 };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: "Weak", score: 2 };
  if (score === 2) return { label: "Fair", score: 3 };
  return { label: "Strong", score: 4 };
}
