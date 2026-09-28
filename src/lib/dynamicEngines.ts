/**
 * Dynamic Engine Loader & Cache
 * Zero SSR overhead, pure client-side on-demand dynamic loading.
 * Slashes First Contentful Paint (FCP) and Total Blocking Time (TBT)
 * by deferring ~2MB of heavy barcode compilers (bwip-js, jsPDF, JSZip, QRCode, JsBarcode)
 * until the user interacts with that specific symbology or export action.
 */

let jsBarcodePromise: Promise<any> | null = null;
let qrCodePromise: Promise<any> | null = null;
let bwipJsPromise: Promise<any> | null = null;
let jsPdfPromise: Promise<any> | null = null;
let jsZipPromise: Promise<any> | null = null;

/**
 * Dynamically loads JsBarcode on demand
 */
export async function getJsBarcode(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsBarcodePromise) {
    jsBarcodePromise = import("jsbarcode").then((mod) => mod.default || mod);
  }
  return jsBarcodePromise;
}

/**
 * Dynamically loads QRCode on demand
 */
export async function getQRCode(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!qrCodePromise) {
    qrCodePromise = import("qrcode").then((mod) => mod.default || mod);
  }
  return qrCodePromise;
}

/**
 * Dynamically loads bwip-js on demand (~1MB PostScript barcode engine)
 */
export async function getBwipJs(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!bwipJsPromise) {
    bwipJsPromise = import("bwip-js").then((mod) => mod.default || mod);
  }
  return bwipJsPromise;
}

/**
 * Dynamically loads jsPDF on demand (~490KB)
 */
export async function getJsPDF(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsPdfPromise) {
    jsPdfPromise = import("jspdf").then((mod) => mod.jsPDF || mod.default || mod);
  }
  return jsPdfPromise;
}

/**
 * Dynamically loads JSZip on demand
 */
export async function getJSZip(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsZipPromise) {
    jsZipPromise = import("jszip").then((mod) => mod.default || mod);
  }
  return jsZipPromise;
}

/**
 * Robust Dynamic QR Code to Canvas Renderer
 */
export async function renderQRCode(canvas: HTMLCanvasElement, text: string, options: any): Promise<void> {
  const qr = await getQRCode();
  if (!qr) throw new Error("QRCode engine unavailable");
  return new Promise((resolve, reject) => {
    qr.toCanvas(canvas, text, options, (err: any) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

/**
 * Robust Dynamic bwip-js to Canvas Renderer
 */
export async function renderBwipJs(canvas: HTMLCanvasElement, options: any): Promise<void> {
  const bwip = await getBwipJs();
  if (!bwip) throw new Error("bwip-js engine unavailable");
  return new Promise((resolve, reject) => {
    try {
      bwip.toCanvas(canvas, options);
      resolve();
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Robust Dynamic JsBarcode to Canvas Renderer
 */
export async function renderJsBarcode(canvas: HTMLCanvasElement, text: string, options: any): Promise<void> {
  const barcode = await getJsBarcode();
  if (!barcode) throw new Error("JsBarcode engine unavailable");
  barcode(canvas, text, options);
}
