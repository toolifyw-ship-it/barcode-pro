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

function resolveJsBarcodeFn(mod: any): any {
  if (typeof mod === "function") return mod;
  if (mod && typeof mod.default === "function") return mod.default;
  if (mod?.default && typeof mod.default.default === "function") return mod.default.default;
  if (typeof window !== "undefined" && typeof (window as unknown as { JsBarcode?: unknown }).JsBarcode === "function") {
    return (window as unknown as { JsBarcode: unknown }).JsBarcode;
  }
  return mod?.default || mod || null;
}

function resolveQRCodeModule(mod: any): any {
  if (mod && typeof mod.toCanvas === "function") return mod;
  if (mod?.default && typeof mod.default.toCanvas === "function") return mod.default;
  if (mod?.default?.default && typeof mod.default.default.toCanvas === "function") return mod.default.default;
  return mod?.default || mod || null;
}

function resolveBwipModule(mod: any): any {
  if (mod && typeof mod.toCanvas === "function") return mod;
  if (mod?.default && typeof mod.default.toCanvas === "function") return mod.default;
  if (mod?.default?.default && typeof mod.default.default.toCanvas === "function") return mod.default.default;
  return mod?.default || mod || null;
}

/**
 * Dynamically loads JsBarcode on demand
 */
export async function getJsBarcode(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsBarcodePromise) {
    jsBarcodePromise = import("jsbarcode")
      .then((mod) => resolveJsBarcodeFn(mod))
      .catch((err) => {
        jsBarcodePromise = null;
        throw err;
      });
  }
  return jsBarcodePromise;
}

/**
 * Dynamically loads QRCode on demand
 */
export async function getQRCode(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!qrCodePromise) {
    qrCodePromise = import("qrcode")
      .then((mod) => resolveQRCodeModule(mod))
      .catch((err) => {
        qrCodePromise = null;
        throw err;
      });
  }
  return qrCodePromise;
}

/**
 * Dynamically loads bwip-js on demand (~1MB PostScript barcode engine)
 */
export async function getBwipJs(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!bwipJsPromise) {
    bwipJsPromise = import("bwip-js")
      .then((mod) => resolveBwipModule(mod))
      .catch((err) => {
        bwipJsPromise = null;
        throw err;
      });
  }
  return bwipJsPromise;
}

/**
 * Dynamically loads jsPDF on demand (~490KB)
 */
export async function getJsPDF(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsPdfPromise) {
    jsPdfPromise = import("jspdf")
      .then((mod) => mod.jsPDF || mod.default || mod)
      .catch((err) => {
        jsPdfPromise = null;
        throw err;
      });
  }
  return jsPdfPromise;
}

/**
 * Dynamically loads JSZip on demand
 */
export async function getJSZip(): Promise<any> {
  if (typeof window === "undefined") return null;
  if (!jsZipPromise) {
    jsZipPromise = import("jszip")
      .then((mod) => mod.default || mod)
      .catch((err) => {
        jsZipPromise = null;
        throw err;
      });
  }
  return jsZipPromise;
}

/**
 * Robust Dynamic QR Code to Canvas Renderer
 */
export async function renderQRCode(canvas: HTMLCanvasElement, text: string, options: any): Promise<void> {
  const qr = await getQRCode();
  if (!qr || typeof qr.toCanvas !== "function") throw new Error("QRCode engine unavailable");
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
  if (!bwip || typeof bwip.toCanvas !== "function") throw new Error("bwip-js engine unavailable");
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
  if (typeof barcode !== "function") throw new Error("JsBarcode engine unavailable");
  barcode(canvas, text, options);
}

/**
 * True Vector SVG QR Code Generator (<path> vector geometry)
 */
export async function renderQRCodeSVG(text: string, options: Record<string, any>): Promise<string> {
  const qr = await getQRCode();
  if (!qr || typeof qr.toString !== "function") {
    throw new Error("QRCode SVG engine unavailable");
  }
  return new Promise((resolve, reject) => {
    qr.toString(text, { ...options, type: "svg" }, (err: any, svgStr: string) => {
      if (err || !svgStr) reject(err || new Error("Empty QR SVG output"));
      else resolve(svgStr);
    });
  });
}

/**
 * True Vector SVG bwip-js Generator (<path> vector geometry)
 */
export async function renderBwipJsSVG(options: Record<string, any>): Promise<string> {
  const bwip = await getBwipJs();
  if (!bwip || typeof bwip.toSVG !== "function") {
    throw new Error("bwip-js SVG engine unavailable");
  }
  const svgStr = bwip.toSVG(options);
  if (!svgStr || typeof svgStr !== "string") {
    throw new Error("Empty bwip-js SVG output");
  }
  return svgStr;
}

/**
 * True Vector SVG JsBarcode Generator (<rect> & <text> vector geometry)
 */
export async function renderJsBarcodeSVG(text: string, options: Record<string, any>): Promise<string> {
  const barcode = await getJsBarcode();
  if (!barcode) throw new Error("JsBarcode engine unavailable");
  const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  barcode(svgEl, text, options);
  svgEl.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(svgEl);
}

function escapeXmlText(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Cleanly extends a true vector SVG downward with an editable vector <text> label tag
 */
export function appendVectorTagToSvg(
  svgMarkup: string,
  tagText: string,
  fgColor: string = "#000000",
  bgColor: string = "#ffffff"
): string {
  const cleanTag = tagText.trim();
  if (!cleanTag) return svgMarkup;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, "image/svg+xml");
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== "svg") return svgMarkup;

    const vbAttr = svg.getAttribute("viewBox");
    let minX = 0;
    let minY = 0;
    let vbW = parseFloat(svg.getAttribute("width") || "300") || 300;
    let vbH = parseFloat(svg.getAttribute("height") || "120") || 120;

    if (vbAttr) {
      const parts = vbAttr.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
        [minX, minY, vbW, vbH] = parts;
      }
    } else {
      svg.setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);
    }

    const fontSize = Math.max(8, Math.min(16, Math.round(vbW * 0.045)));
    const extraH = fontSize + 18;
    const newH = vbH + extraH;

    svg.setAttribute("viewBox", `${minX} ${minY} ${vbW} ${newH}`);
    if (svg.hasAttribute("height")) {
      const numericH = parseFloat(svg.getAttribute("height") || "");
      if (Number.isFinite(numericH) && numericH > 0) {
        const scaleRatio = numericH / vbH;
        svg.setAttribute("height", String(Math.round(newH * scaleRatio)));
      }
    }

    const ns = "http://www.w3.org/2000/svg";
    const bgRect = doc.createElementNS(ns, "rect");
    bgRect.setAttribute("x", String(minX));
    bgRect.setAttribute("y", String(minY + vbH));
    bgRect.setAttribute("width", String(vbW));
    bgRect.setAttribute("height", String(extraH));
    bgRect.setAttribute("fill", bgColor || "#ffffff");
    svg.appendChild(bgRect);

    const divider = doc.createElementNS(ns, "line");
    divider.setAttribute("x1", String(minX + 8));
    divider.setAttribute("y1", String(minY + vbH + 2));
    divider.setAttribute("x2", String(minX + vbW - 8));
    divider.setAttribute("y2", String(minY + vbH + 2));
    divider.setAttribute("stroke", fgColor || "#000000");
    divider.setAttribute("stroke-opacity", "0.22");
    divider.setAttribute("stroke-dasharray", "3 2");
    divider.setAttribute("stroke-width", "1");
    svg.appendChild(divider);

    const textEl = doc.createElementNS(ns, "text");
    textEl.setAttribute("x", String(minX + vbW / 2));
    textEl.setAttribute("y", String(minY + vbH + extraH / 2 + fontSize * 0.35));
    textEl.setAttribute("text-anchor", "middle");
    textEl.setAttribute("fill", fgColor || "#000000");
    textEl.setAttribute("font-family", "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif");
    textEl.setAttribute("font-size", String(fontSize));
    textEl.setAttribute("font-weight", "700");
    textEl.textContent = cleanTag;
    svg.appendChild(textEl);

    return new XMLSerializer().serializeToString(svg);
  } catch {
    return svgMarkup;
  }
}

export function escapeSvgTextValue(val: string): string {
  return escapeXmlText(val);
}
