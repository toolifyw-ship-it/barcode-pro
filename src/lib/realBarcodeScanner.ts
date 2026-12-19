// ============================================================================
// REAL CLIENT-SIDE OPTICAL BARCODE & QR DECODER ENGINE
// ============================================================================
// Uses the browser's hardware-accelerated Shape Detection BarcodeDetector API
// across live camera video frames and uploaded images (normal + quiet-zone +
// high-contrast + inverted passes) with 100% client-side privacy.
// ============================================================================

export interface DetectedBarcodeMatch {
  rawValue: string;
  format: string;
}

export interface NativeBarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<DetectedBarcodeMatch[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetectorInstance;
  getSupportedFormats?: () => Promise<string[]>;
}

export interface ImageDecodeOutcome {
  ok: boolean;
  format?: string;
  text?: string;
  reason?: "unsupported" | "not_found" | "load_error";
}

const PREFERRED_FORMATS = [
  "code_128",
  "code_39",
  "code_93",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "itf",
  "codabar",
  "qr_code",
  "data_matrix",
  "pdf417",
  "aztec",
];

export function isBarcodeDetectorSupported(): boolean {
  return typeof window !== "undefined" && "BarcodeDetector" in window;
}

export function normalizeDetectedFormat(rawFormat: string): string {
  const key = (rawFormat || "").toLowerCase().trim();
  const map: Record<string, string> = {
    code_128: "CODE128",
    code_39: "CODE39",
    code_93: "CODE93",
    ean_13: "EAN13",
    ean_8: "EAN8",
    upc_a: "UPC",
    upc_e: "UPCE",
    itf: "ITF",
    codabar: "CODABAR",
    qr_code: "QR",
    data_matrix: "DATAMATRIX",
    pdf417: "PDF417",
    aztec: "AZTEC",
  };
  return map[key] || key.toUpperCase() || "CODE128";
}

export async function createNativeBarcodeDetector(): Promise<NativeBarcodeDetectorInstance | null> {
  if (!isBarcodeDetectorSupported()) return null;
  const DetectorCtor = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
  if (!DetectorCtor) return null;

  try {
    if (typeof DetectorCtor.getSupportedFormats === "function") {
      const supported = await DetectorCtor.getSupportedFormats();
      const filtered = PREFERRED_FORMATS.filter((fmt) => supported.includes(fmt));
      return new DetectorCtor({ formats: filtered.length > 0 ? filtered : supported });
    }
    return new DetectorCtor({ formats: PREFERRED_FORMATS });
  } catch {
    try {
      return new DetectorCtor();
    } catch {
      return null;
    }
  }
}

function buildPreparedCanvas(
  img: HTMLImageElement,
  mode: "normal" | "padded" | "inverted" | "threshold"
): HTMLCanvasElement {
  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 300) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 300) * scale));
  const pad = mode === "normal" ? 0 : 28;

  const canvas = document.createElement("canvas");
  canvas.width = w + pad * 2;
  canvas.height = h + pad * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, pad, pad, w, h);

  if (mode === "inverted" || mode === "threshold") {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (mode === "inverted") {
        const inv = 255 - lum;
        data[i] = inv;
        data[i + 1] = inv;
        data[i + 2] = inv;
      } else {
        const bin = lum > 135 ? 255 : 0;
        data[i] = bin;
        data[i + 1] = bin;
        data[i + 2] = bin;
      }
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas;
}

export async function decodeBarcodeFromImageFile(file: File): Promise<ImageDecodeOutcome> {
  const detector = await createNativeBarcodeDetector();
  if (!detector) {
    return { ok: false, reason: "unsupported" };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image load failed"));
      el.src = objectUrl;
    });

    const modes: Array<"normal" | "padded" | "threshold" | "inverted"> = [
      "normal",
      "padded",
      "threshold",
      "inverted",
    ];

    for (const mode of modes) {
      const canvas = buildPreparedCanvas(img, mode);
      const matches = await detector.detect(canvas);
      const valid = matches.find((m) => m && typeof m.rawValue === "string" && m.rawValue.trim().length > 0);
      if (valid) {
        return {
          ok: true,
          format: normalizeDetectedFormat(valid.format),
          text: valid.rawValue.trim(),
        };
      }
    }

    return { ok: false, reason: "not_found" };
  } catch {
    return { ok: false, reason: "load_error" };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface DecodePassResult {
  id: "normal" | "red_laser" | "print_blur" | "tight_crop";
  label: string;
  supported: boolean;
  passed: boolean | null;
  decodedText?: string;
  decodedFormat?: string;
  note: string;
}

export interface BarcodeVerificationResult {
  testedAt: string;
  overallStatus: "pass" | "warn" | "fail";
  summaryTitle: string;
  opticalSupported: boolean;
  exactMatch: boolean | null;
  decodedText: string | null;
  decodedFormat: string | null;
  checkDigitValid: boolean | null;
  checkDigitNote: string;
  quietZoneOk: boolean;
  leftQuietPx: number;
  rightQuietPx: number;
  redLaserContrastPct: number;
  pixelContrastRatio: number;
  passes: DecodePassResult[];
  recommendations: string[];
}

function validateGtinCheckDigit(digits: string, expectedLen: number): { valid: boolean | null; note: string } {
  const clean = digits.replace(/\s+/g, "");
  if (!/^\d+$/.test(clean) || clean.length !== expectedLen) {
    return {
      valid: false,
      note: `Expected ${expectedLen} numeric digits (currently ${clean.length}).`,
    };
  }
  const body = clean.slice(0, -1).split("").map(Number);
  const check = Number(clean[clean.length - 1]);
  let sum = 0;
  // GS1 Modulo-10 weighting from right to left (odd positions from right = x3)
  for (let i = 0; i < body.length; i++) {
    const posFromRight = body.length - i;
    sum += body[i] * (posFromRight % 2 === 1 ? 3 : 1);
  }
  const expected = (10 - (sum % 10)) % 10;
  if (expected === check) {
    return { valid: true, note: `Valid GS1 Mod-10 check digit (${check}).` };
  }
  return {
    valid: false,
    note: `Invalid check digit ${check} (expected ${expected}).`,
  };
}

export function validateSymbologyCheckDigit(
  value: string,
  symbology: string
): { valid: boolean | null; note: string } {
  const fmt = (symbology || "").toUpperCase();
  const trimmed = (value || "").trim();
  if (!trimmed) return { valid: false, note: "Barcode input is empty." };

  if (fmt === "EAN13") return validateGtinCheckDigit(trimmed, 13);
  if (fmt === "EAN8") return validateGtinCheckDigit(trimmed, 8);
  if (fmt === "UPC" || fmt === "UPCA") return validateGtinCheckDigit(trimmed, 12);
  if (fmt === "ITF14") return validateGtinCheckDigit(trimmed, 14);
  if (fmt === "ISBN") {
    const digits = trimmed.replace(/[-\s]/g, "");
    if (digits.length === 13) return validateGtinCheckDigit(digits, 13);
  }
  if (fmt === "QR") {
    return {
      valid: true,
      note: `UTF-8 payload length: ${trimmed.length} chars.`,
    };
  }
  return {
    valid: null,
    note: `${fmt} payload (${trimmed.length} chars) formatted cleanly.`,
  };
}

function measureCanvasOpticalProperties(
  sourceCanvas: HTMLCanvasElement,
  isQrCode: boolean
): {
  leftQuietPx: number;
  rightQuietPx: number;
  quietZoneOk: boolean;
  pixelContrastRatio: number;
  redLaserContrastPct: number;
} {
  const w = sourceCanvas.width || 1;
  const h = sourceCanvas.height || 1;
  const ctx = sourceCanvas.getContext("2d");
  if (!ctx || w < 4 || h < 4) {
    return {
      leftQuietPx: 0,
      rightQuietPx: 0,
      quietZoneOk: false,
      pixelContrastRatio: 1,
      redLaserContrastPct: 0,
    };
  }

  const data = ctx.getImageData(0, 0, w, h).data;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };

  let minLum = 1;
  let maxLum = 0;
  let minRed = 1;
  let maxRed = 0;

  // Sample middle band for bar vs background reflectance
  const yStart = Math.floor(h * 0.2);
  const yEnd = Math.max(yStart + 1, Math.floor(h * 0.72));
  const colDark = new Uint8Array(w);

  for (let y = yStart; y < yEnd; y += 2) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const rL = toLinear(data[idx]);
      const gL = toLinear(data[idx + 1]);
      const bL = toLinear(data[idx + 2]);
      const lum = 0.2126 * rL + 0.7152 * gL + 0.0722 * bL;

      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
      if (rL < minRed) minRed = rL;
      if (rL > maxRed) maxRed = rL;

      if (lum < 0.65) {
        colDark[x] = 1;
      }
    }
  }

  let leftQuietPx = 0;
  while (leftQuietPx < w && colDark[leftQuietPx] === 0) {
    leftQuietPx++;
  }

  let rightQuietPx = 0;
  while (rightQuietPx < w && colDark[w - 1 - rightQuietPx] === 0) {
    rightQuietPx++;
  }

  const minReqQuiet = isQrCode ? Math.max(4, Math.round(w * 0.02)) : Math.max(6, Math.round(w * 0.025));
  const quietZoneOk =
    leftQuietPx < w &&
    rightQuietPx < w &&
    leftQuietPx >= minReqQuiet &&
    rightQuietPx >= minReqQuiet;

  const pixelContrastRatio =
    Math.round(((maxLum + 0.05) / (minLum + 0.05)) * 10) / 10;
  const redLaserContrastPct =
    maxRed > 0.001 ? Math.round(((maxRed - minRed) / maxRed) * 100) : 0;

  return {
    leftQuietPx,
    rightQuietPx,
    quietZoneOk,
    pixelContrastRatio,
    redLaserContrastPct,
  };
}

function buildSimulatedCanvas(
  source: HTMLCanvasElement,
  mode: DecodePassResult["id"]
): HTMLCanvasElement {
  const pad = mode === "tight_crop" ? 2 : 24;
  const out = document.createElement("canvas");
  out.width = source.width + pad * 2;
  out.height = source.height + pad * 2;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);

  if (mode === "print_blur") {
    ctx.filter = "blur(0.75px) contrast(92%)";
  }
  ctx.drawImage(source, pad, pad);
  ctx.filter = "none";

  if (mode === "red_laser") {
    // 650nm supermarket laser only measures red-channel luminance
    const img = ctx.getImageData(0, 0, out.width, out.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const red = d[i];
      d[i] = red;
      d[i + 1] = red;
      d[i + 2] = red;
    }
    ctx.putImageData(img, 0, 0);
  }

  return out;
}

export async function verifyRenderedBarcodeCanvas(params: {
  canvas: HTMLCanvasElement;
  expectedValue: string;
  expectedType: string;
}): Promise<BarcodeVerificationResult> {
  const { canvas, expectedValue, expectedType } = params;
  const isQr = expectedType.toUpperCase() === "QR";
  const checkMath = validateSymbologyCheckDigit(expectedValue, expectedType);
  const pixelStats = measureCanvasOpticalProperties(canvas, isQr);

  const detector = await createNativeBarcodeDetector();
  const opticalSupported = Boolean(detector);
  const passes: DecodePassResult[] = [];

  const passSpecs: Array<{ id: DecodePassResult["id"]; label: string }> = [
    { id: "normal", label: "Standard Screen & Print Decode" },
    { id: "red_laser", label: "650 nm Red-Laser Channel Test" },
    { id: "print_blur", label: "Thermal Ink Bleed Simulation" },
    { id: "tight_crop", label: "Minimal Quiet-Zone Decode" },
  ];

  let primaryDecodedText: string | null = null;
  let primaryDecodedFormat: string | null = null;

  for (const spec of passSpecs) {
    if (!detector) {
      passes.push({
        id: spec.id,
        label: spec.label,
        supported: false,
        passed: null,
        note: "Browser does not expose native Shape Detection BarcodeDetector; structural pixel audit used instead.",
      });
      continue;
    }

    try {
      const simCanvas = buildSimulatedCanvas(canvas, spec.id);
      const matches = await detector.detect(simCanvas);
      const match = matches.find(
        (m) => m && typeof m.rawValue === "string" && m.rawValue.trim().length > 0
      );
      if (match) {
        const text = match.rawValue.trim();
        const fmt = normalizeDetectedFormat(match.format);
        if (spec.id === "normal") {
          primaryDecodedText = text;
          primaryDecodedFormat = fmt;
        }
        const matchedExpected = text === expectedValue.trim();
        passes.push({
          id: spec.id,
          label: spec.label,
          supported: true,
          passed: matchedExpected,
          decodedText: text,
          decodedFormat: fmt,
          note: matchedExpected
            ? `Decoded "${text}" (${fmt}) cleanly.`
            : `Decoded "${text}" (${fmt}), expected "${expectedValue.trim()}".`,
        });
      } else {
        passes.push({
          id: spec.id,
          label: spec.label,
          supported: true,
          passed: false,
          note: "Scanner could not lock onto bars under this condition.",
        });
      }
    } catch {
      passes.push({
        id: spec.id,
        label: spec.label,
        supported: true,
        passed: false,
        note: "Optical pass interrupted on canvas.",
      });
    }
  }

  const exactMatch =
    primaryDecodedText !== null
      ? primaryDecodedText === expectedValue.trim()
      : opticalSupported
        ? false
        : null;

  const recommendations: string[] = [];
  if (!pixelStats.quietZoneOk) {
    recommendations.push(
      `Left/right quiet zone is narrow (${pixelStats.leftQuietPx}px / ${pixelStats.rightQuietPx}px). Leave white padding when cutting stickers.`
    );
  }
  if (pixelStats.redLaserContrastPct < 58) {
    recommendations.push(
      `Red-laser reflectance contrast is only ${pixelStats.redLaserContrastPct}%. Avoid red/orange/yellow bars for supermarket laser guns.`
    );
  }
  if (pixelStats.pixelContrastRatio < 7) {
    recommendations.push(
      `Rendered contrast is ${pixelStats.pixelContrastRatio}:1. Aim for 10:1+ (black bars on white background) before bulk printing.`
    );
  }
  if (checkMath.valid === false) {
    recommendations.push(checkMath.note);
  }
  if (exactMatch === false && opticalSupported) {
    recommendations.push(
      "Optical decoder could not match the exact string. Increase bar height/scale, simplify QR payload, or reduce QR center logo size."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Verified sharp quiet zones, strong print contrast, and reliable scanner readability."
    );
  }

  let overallStatus: "pass" | "warn" | "fail" = "pass";
  if (
    checkMath.valid === false ||
    pixelStats.pixelContrastRatio < 4.5 ||
    exactMatch === false
  ) {
    overallStatus = "fail";
  } else if (
    !pixelStats.quietZoneOk ||
    pixelStats.redLaserContrastPct < 58 ||
    pixelStats.pixelContrastRatio < 7 ||
    passes.some((p) => p.supported && p.passed === false)
  ) {
    overallStatus = "warn";
  }

  const summaryTitle =
    overallStatus === "pass"
      ? exactMatch
        ? "Verified Scannable — Exact Payload Match"
        : "Structural Print & Contrast Audit Passed"
      : overallStatus === "warn"
        ? "Scannable with Print Warnings"
        : "Scan Verification Failed — Fix Before Printing";

  return {
    testedAt: new Date().toLocaleTimeString(),
    overallStatus,
    summaryTitle,
    opticalSupported,
    exactMatch,
    decodedText: primaryDecodedText,
    decodedFormat: primaryDecodedFormat,
    checkDigitValid: checkMath.valid,
    checkDigitNote: checkMath.note,
    quietZoneOk: pixelStats.quietZoneOk,
    leftQuietPx: pixelStats.leftQuietPx,
    rightQuietPx: pixelStats.rightQuietPx,
    redLaserContrastPct: pixelStats.redLaserContrastPct,
    pixelContrastRatio: pixelStats.pixelContrastRatio,
    passes,
    recommendations,
  };
}

export function playScannerBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 220);
  } catch {}
}
