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
