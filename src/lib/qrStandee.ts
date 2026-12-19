import { getJsPDF, getQRCode, renderQRCodeSVG } from "./dynamicEngines";

export type QrStandeeTemplateId = "upi_counter" | "wifi_guest" | "whatsapp_order";
export type QrStandeeThemeId = "royal_blue" | "emerald_pay" | "classic_ink" | "warm_saffron";
export type QrStandeePaperFormat = "a5" | "a4" | "tent_a4";
export type WifiEncryptionType = "WPA" | "WEP" | "nopass";

export interface QrStandeeConfig {
  templateId: QrStandeeTemplateId;
  themeId: QrStandeeThemeId;
  paperFormat: QrStandeePaperFormat;
  businessName: string;
  headline: string;
  subline: string;
  upiId: string;
  upiAmount: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryptionType;
  whatsappPhone: string;
  whatsappMessage: string;
  showCropMarks: boolean;
}

export interface QrStandeeThemeMeta {
  id: QrStandeeThemeId;
  label: string;
  primary: string;
  primaryDark: string;
  accentBg: string;
  accentText: string;
  swatch: string;
}

export const QR_STANDEE_THEMES: QrStandeeThemeMeta[] = [
  {
    id: "royal_blue",
    label: "Royal Blue",
    primary: "#1d4ed8",
    primaryDark: "#1e3a8a",
    accentBg: "#eff6ff",
    accentText: "#1e40af",
    swatch: "#1d4ed8",
  },
  {
    id: "emerald_pay",
    label: "Emerald Pay",
    primary: "#047857",
    primaryDark: "#064e3b",
    accentBg: "#ecfdf5",
    accentText: "#065f46",
    swatch: "#059669",
  },
  {
    id: "warm_saffron",
    label: "Warm Saffron",
    primary: "#c2410c",
    primaryDark: "#7c2d12",
    accentBg: "#fff7ed",
    accentText: "#9a3412",
    swatch: "#ea580c",
  },
  {
    id: "classic_ink",
    label: "Classic Ink",
    primary: "#0f172a",
    primaryDark: "#020617",
    accentBg: "#f1f5f9",
    accentText: "#0f172a",
    swatch: "#0f172a",
  },
];

export const QR_STANDEE_TEMPLATES: Array<{
  id: QrStandeeTemplateId;
  label: string;
  subtitle: string;
  defaultHeadline: string;
  defaultSubline: string;
  defaultTheme: QrStandeeThemeId;
}> = [
  {
    id: "upi_counter",
    label: "UPI Payment Standee",
    subtitle: "GPay, PhonePe, Paytm & BHIM counter card",
    defaultHeadline: "SCAN & PAY HERE",
    defaultSubline: "Accepted on BHIM • Google Pay • PhonePe • Paytm",
    defaultTheme: "royal_blue",
  },
  {
    id: "wifi_guest",
    label: "Guest Wi-Fi Card",
    subtitle: "Cafés, offices & hotels auto-connect QR",
    defaultHeadline: "FREE GUEST WI-FI",
    defaultSubline: "Point your phone camera at the QR to connect instantly",
    defaultTheme: "classic_ink",
  },
  {
    id: "whatsapp_order",
    label: "WhatsApp Order Card",
    subtitle: "Instant chat, catalog, or customer review",
    defaultHeadline: "CHAT ON WHATSAPP",
    defaultSubline: "Scan to order, book an appointment, or leave a review",
    defaultTheme: "emerald_pay",
  },
];

export const QR_STANDEE_PAPER_FORMATS: Array<{
  id: QrStandeePaperFormat;
  label: string;
  sizeNote: string;
}> = [
  { id: "a5", label: "A5 Standee", sizeNote: "148 × 210 mm" },
  { id: "a4", label: "A4 Poster", sizeNote: "210 × 297 mm" },
  { id: "tent_a4", label: "A4 Table Tent", sizeNote: "2-sided fold" },
];

export const DEFAULT_QR_STANDEE_CONFIG: QrStandeeConfig = {
  templateId: "upi_counter",
  themeId: "royal_blue",
  paperFormat: "a5",
  businessName: "YOUR STORE NAME",
  headline: "SCAN & PAY HERE",
  subline: "Accepted on BHIM • Google Pay • PhonePe • Paytm",
  upiId: "merchant@upi",
  upiAmount: "",
  wifiSsid: "Guest_WiFi",
  wifiPassword: "",
  wifiEncryption: "WPA",
  whatsappPhone: "+919876543210",
  whatsappMessage: "Hello, I would like to place an order.",
  showCropMarks: true,
};

export function getStandeeTheme(themeId: QrStandeeThemeId): QrStandeeThemeMeta {
  return QR_STANDEE_THEMES.find((t) => t.id === themeId) || QR_STANDEE_THEMES[0];
}

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, "\\$1");
}

function sanitizeXml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sanitizeFilenameSegment(val: string, fallback: string): string {
  const cleaned = val
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return cleaned || fallback;
}

export function buildStandeeQrPayload(config: QrStandeeConfig): string {
  if (config.templateId === "wifi_guest") {
    const ssid = config.wifiSsid.trim() || "Guest_WiFi";
    const enc = config.wifiEncryption;
    const pass = enc === "nopass" ? "" : config.wifiPassword;
    return `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${escapeWifiField(pass)};;`;
  }

  if (config.templateId === "whatsapp_order") {
    const digits = config.whatsappPhone.replace(/[^\d]/g, "");
    const cleanPhone = digits || "919876543210";
    const msg = config.whatsappMessage.trim();
    return msg ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : `https://wa.me/${cleanPhone}`;
  }

  // UPI counter standee
  const pa = config.upiId.trim() || "merchant@upi";
  const pn = config.businessName.trim() || "Store";
  const params = new URLSearchParams();
  params.set("pa", pa);
  params.set("pn", pn);
  const amountNum = Number(config.upiAmount.trim());
  if (config.upiAmount.trim() && Number.isFinite(amountNum) && amountNum > 0) {
    params.set("am", amountNum.toFixed(2));
  }
  params.set("cu", "INR");
  return `upi://pay?${params.toString()}`;
}

export function parseExistingPayloadIntoStandee(
  rawInput: string,
  current: QrStandeeConfig
): Partial<QrStandeeConfig> | null {
  const value = rawInput.trim();
  if (!value) return null;

  if (/^upi:\/\/pay\?/i.test(value)) {
    try {
      const qs = value.slice(value.indexOf("?") + 1);
      const params = new URLSearchParams(qs);
      const pa = params.get("pa") || current.upiId;
      const pn = params.get("pn") || current.businessName;
      const am = params.get("am") || "";
      return {
        templateId: "upi_counter",
        upiId: pa,
        businessName: pn,
        upiAmount: am,
        headline: "SCAN & PAY HERE",
        subline: "Accepted on BHIM • Google Pay • PhonePe • Paytm",
      };
    } catch {
      return null;
    }
  }

  if (/^WIFI:/i.test(value)) {
    const encMatch = value.match(/T:([^;]*)/i);
    const ssidMatch = value.match(/S:((?:\\.|[^;])*)/i);
    const passMatch = value.match(/P:((?:\\.|[^;])*)/i);
    const unescape = (s: string) => s.replace(/\\([\\;,:"])/g, "$1");
    const rawEnc = (encMatch?.[1] || "WPA").toUpperCase();
    const wifiEncryption: WifiEncryptionType =
      rawEnc === "WEP" ? "WEP" : rawEnc === "NOPASS" ? "nopass" : "WPA";
    return {
      templateId: "wifi_guest",
      wifiEncryption,
      wifiSsid: ssidMatch ? unescape(ssidMatch[1]) : current.wifiSsid,
      wifiPassword: passMatch ? unescape(passMatch[1]) : "",
      headline: "FREE GUEST WI-FI",
      subline: "Point your phone camera at the QR to connect instantly",
    };
  }

  if (/^https?:\/\/wa\.me\//i.test(value)) {
    try {
      const parsed = new URL(value);
      const digits = parsed.pathname.replace(/[^\d]/g, "");
      const text = parsed.searchParams.get("text") || "";
      return {
        templateId: "whatsapp_order",
        whatsappPhone: digits ? `+${digits}` : current.whatsappPhone,
        whatsappMessage: text,
        headline: "CHAT ON WHATSAPP",
        subline: "Scan to order, book an appointment, or leave a review",
      };
    } catch {
      return null;
    }
  }

  return null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): void {
  const clean = text.trim();
  if (!clean) return;
  if (ctx.measureText(clean).width <= maxWidth) {
    ctx.fillText(clean, x, y);
    return;
  }
  let truncated = clean;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  ctx.fillText(`${truncated}…`, x, y);
}

function drawHeaderEmblem(
  ctx: CanvasRenderingContext2D,
  templateId: QrStandeeTemplateId,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (templateId === "wifi_guest") {
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.34, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    [0.34, 0.56].forEach((scale) => {
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.34, r * scale, Math.PI * 1.22, Math.PI * 1.78);
      ctx.stroke();
    });
  } else if (templateId === "whatsapp_order") {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.04, r * 0.48, Math.PI * 0.72, Math.PI * 2.42);
    ctx.lineTo(cx - r * 0.44, cy + r * 0.46);
    ctx.closePath();
    ctx.stroke();
  } else {
    // Crisp Rupee / Pay glyph emblem
    ctx.fillStyle = color === "#0f172a" ? "#f8fafc" : "#ffffff";
    ctx.font = `800 ${Math.round(r * 1.08)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₹", cx, cy + r * 0.04);
  }
  ctx.restore();
}

export async function renderQrStandeeCanvas(
  canvas: HTMLCanvasElement,
  config: QrStandeeConfig,
  width = 888,
  height = 1260
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = width;
  canvas.height = height;

  const theme = getStandeeTheme(config.themeId);
  const scale = width / 888;
  const payload = buildStandeeQrPayload(config);

  // Outer white print sheet
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const pad = Math.round(34 * scale);
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const cardRadius = Math.round(36 * scale);

  // Optional subtle crop/cut frame
  if (config.showCropMarks) {
    ctx.save();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.setLineDash([10 * scale, 8 * scale]);
    ctx.strokeRect(
      Math.round(14 * scale),
      Math.round(14 * scale),
      width - Math.round(28 * scale),
      height - Math.round(28 * scale)
    );
    ctx.restore();
  }

  // Card background & border
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = Math.max(2, 4 * scale);
  ctx.strokeStyle = theme.primary;
  ctx.stroke();

  // Clip card contents inside rounded perimeter
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
  ctx.clip();

  // Top header gradient band
  const headerH = Math.round(cardH * 0.25);
  const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
  grad.addColorStop(0, theme.primary);
  grad.addColorStop(1, theme.primaryDark);
  ctx.fillStyle = grad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  // Header emblem + store title + headline
  const cx = width / 2;
  const emblemR = Math.round(34 * scale);
  drawHeaderEmblem(ctx, config.templateId, cx, cardY + Math.round(headerH * 0.26), emblemR, theme.primary);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = `700 ${Math.round(24 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
  const biz = (config.businessName.trim() || "YOUR STORE NAME").toUpperCase();
  drawTruncatedText(ctx, biz, cx, cardY + Math.round(headerH * 0.56), cardW - 72 * scale);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${Math.round(46 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
  const headline = config.headline.trim() || "SCAN HERE";
  drawTruncatedText(ctx, headline, cx, cardY + Math.round(headerH * 0.8), cardW - 64 * scale);

  // Subtle decorative bottom stripe under header
  ctx.fillStyle = theme.accentBg;
  ctx.fillRect(cardX, cardY + headerH, cardW, Math.round(10 * scale));

  // Optional UPI amount pill above QR
  let qrTopY = cardY + headerH + Math.round(52 * scale);
  const amountVal = Number(config.upiAmount.trim());
  if (config.templateId === "upi_counter" && config.upiAmount.trim() && Number.isFinite(amountVal) && amountVal > 0) {
    const pillW = Math.round(260 * scale);
    const pillH = Math.round(52 * scale);
    const pillX = cx - pillW / 2;
    const pillY = cardY + headerH + Math.round(30 * scale);
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, Math.round(26 * scale));
    ctx.fillStyle = theme.accentBg;
    ctx.fill();
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = Math.max(1.5, 2.5 * scale);
    ctx.stroke();

    ctx.fillStyle = theme.accentText;
    ctx.font = `800 ${Math.round(26 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText(`Amount: ₹${amountVal.toFixed(2)}`, cx, pillY + pillH / 2 + 1 * scale);
    qrTopY = pillY + pillH + Math.round(26 * scale);
  }

  // QR Frame Box with crisp corner scan brackets
  const qrSize = Math.round(470 * scale);
  const framePad = Math.round(28 * scale);
  const frameSize = qrSize + framePad * 2;
  const frameX = Math.round(cx - frameSize / 2);
  const frameY = qrTopY;

  drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, Math.round(28 * scale));
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, 2.5 * scale);
  ctx.strokeStyle = "#cbd5e1";
  ctx.stroke();

  // Corner scan brackets
  const brLen = Math.round(44 * scale);
  const brOff = Math.round(12 * scale);
  ctx.save();
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = Math.max(3, 6 * scale);
  ctx.lineCap = "round";
  const fx0 = frameX - brOff;
  const fy0 = frameY - brOff;
  const fx1 = frameX + frameSize + brOff;
  const fy1 = frameY + frameSize + brOff;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(fx0, fy0 + brLen);
  ctx.lineTo(fx0, fy0);
  ctx.lineTo(fx0 + brLen, fy0);
  ctx.stroke();
  // Top-right
  ctx.beginPath();
  ctx.moveTo(fx1 - brLen, fy0);
  ctx.lineTo(fx1, fy0);
  ctx.lineTo(fx1, fy0 + brLen);
  ctx.stroke();
  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(fx0, fy1 - brLen);
  ctx.lineTo(fx0, fy1);
  ctx.lineTo(fx0 + brLen, fy1);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(fx1 - brLen, fy1);
  ctx.lineTo(fx1, fy1);
  ctx.lineTo(fx1, fy1 - brLen);
  ctx.stroke();
  ctx.restore();

  // Render crisp QR code into offscreen canvas
  const qrCanvas = document.createElement("canvas");
  const qr = await getQRCode();
  if (qr && typeof qr.toCanvas === "function") {
    await new Promise<void>((resolve, reject) => {
      qr.toCanvas(
        qrCanvas,
        payload,
        {
          width: qrSize,
          margin: 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#0f172a",
            light: "#ffffff",
          },
        },
        (err: unknown) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, frameX + framePad, frameY + framePad, qrSize, qrSize);
    ctx.imageSmoothingEnabled = true;
  }

  // Detail Badge(s) below QR
  const detailY = frameY + frameSize + Math.round(38 * scale);
  const boxW = cardW - Math.round(92 * scale);
  const boxX = cx - boxW / 2;

  if (config.templateId === "wifi_guest") {
    const boxH = Math.round(132 * scale);
    drawRoundedRect(ctx, boxX, detailY, boxW, boxH, Math.round(20 * scale));
    ctx.fillStyle = theme.accentBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeStyle = theme.primary;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = `700 ${Math.round(18 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("NETWORK (SSID)", boxX + 26 * scale, detailY + 34 * scale);
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 ${Math.round(26 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    drawTruncatedText(
      ctx,
      config.wifiSsid.trim() || "Guest_WiFi",
      boxX + 26 * scale,
      detailY + 64 * scale,
      boxW - 52 * scale
    );

    ctx.fillStyle = "#475569";
    ctx.font = `700 ${Math.round(18 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
    const passLabel = config.wifiEncryption === "nopass" ? "OPEN NETWORK" : "PASSWORD";
    ctx.fillText(passLabel, boxX + 26 * scale, detailY + 96 * scale);
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 ${Math.round(24 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const passValue =
      config.wifiEncryption === "nopass"
        ? "No password required"
        : config.wifiPassword || "••••••••";
    drawTruncatedText(ctx, passValue, boxX + 200 * scale, detailY + 96 * scale, boxW - 226 * scale);
  } else if (config.templateId === "whatsapp_order") {
    const boxH = Math.round(92 * scale);
    drawRoundedRect(ctx, boxX, detailY, boxW, boxH, Math.round(20 * scale));
    ctx.fillStyle = theme.accentBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeStyle = theme.primary;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `700 ${Math.round(17 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("WHATSAPP NUMBER", cx, detailY + 30 * scale);
    ctx.fillStyle = theme.accentText;
    ctx.font = `800 ${Math.round(30 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    drawTruncatedText(
      ctx,
      config.whatsappPhone.trim() || "+91 98765 43210",
      cx,
      detailY + 64 * scale,
      boxW - 44 * scale
    );
  } else {
    const boxH = Math.round(92 * scale);
    drawRoundedRect(ctx, boxX, detailY, boxW, boxH, Math.round(20 * scale));
    ctx.fillStyle = theme.accentBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeStyle = theme.primary;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `700 ${Math.round(17 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("UPI ID", cx, detailY + 30 * scale);
    ctx.fillStyle = theme.accentText;
    ctx.font = `800 ${Math.round(28 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    drawTruncatedText(
      ctx,
      config.upiId.trim() || "merchant@upi",
      cx,
      detailY + 64 * scale,
      boxW - 44 * scale
    );
  }

  // Footer band
  const footerH = Math.round(120 * scale);
  const footerY = cardY + cardH - footerH;
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(cardX, footerY, cardW, footerH);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(cardX, footerY, cardW, Math.max(1, 2 * scale));

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 ${Math.round(22 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
  const subline = config.subline.trim() || "Scan with any smartphone camera";
  drawTruncatedText(ctx, subline, cx, footerY + Math.round(footerH * 0.4), cardW - 60 * scale);

  ctx.fillStyle = "#64748b";
  ctx.font = `600 ${Math.round(16 * scale)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText(
    "Printed cleanly with Barcoder Pro • 100% Private Local QR Engine",
    cx,
    footerY + Math.round(footerH * 0.74)
  );

  ctx.restore();
}

export async function downloadQrStandeePng(config: QrStandeeConfig): Promise<void> {
  const canvas = document.createElement("canvas");
  await renderQrStandeeCanvas(canvas, config, 1240, 1754);
  const dataUrl = canvas.toDataURL("image/png");
  const slug = sanitizeFilenameSegment(config.businessName, config.templateId);
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `barcoder-standee-${config.templateId}-${slug}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function exportQrStandeePdf(config: QrStandeeConfig): Promise<void> {
  const JsPDF = await getJsPDF();
  if (!JsPDF) throw new Error("PDF engine unavailable");

  const slug = sanitizeFilenameSegment(config.businessName, config.templateId);
  const renderCanvas = document.createElement("canvas");
  await renderQrStandeeCanvas(renderCanvas, config, 1240, 1754);
  const cardDataUrl = renderCanvas.toDataURL("image/png");

  if (config.paperFormat === "a5") {
    const doc = new JsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
    doc.addImage(cardDataUrl, "PNG", 0, 0, 148, 210);
    doc.save(`barcoder-standee-a5-${slug}.pdf`);
    return;
  }

  if (config.paperFormat === "a4") {
    const doc = new JsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.addImage(cardDataUrl, "PNG", 0, 0, 210, 297);
    doc.save(`barcoder-standee-a4-${slug}.pdf`);
    return;
  }

  // Foldable A4 Table Tent: top half rotated 180°, center dashed fold crease, bottom half upright
  const doc = new JsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const halfH = 148.5;
  const pageW = 210;
  // Preserve A5 card aspect ratio (148:210 = ~0.7048) centered inside each half panel
  const cardDrawH = 132;
  const cardDrawW = cardDrawH * (1240 / 1754);
  const xPos = (pageW - cardDrawW) / 2;

  // Create pre-rotated 180° top panel canvas for universal PDF viewer compatibility
  const rotatedCanvas = document.createElement("canvas");
  rotatedCanvas.width = renderCanvas.width;
  rotatedCanvas.height = renderCanvas.height;
  const rctx = rotatedCanvas.getContext("2d");
  if (rctx) {
    rctx.translate(rotatedCanvas.width, rotatedCanvas.height);
    rctx.rotate(Math.PI);
    rctx.drawImage(renderCanvas, 0, 0);
  }
  const rotatedUrl = rotatedCanvas.toDataURL("image/png");

  // Top panel (inverted so both sides read upright once folded)
  doc.addImage(rotatedUrl, "PNG", xPos, 8, cardDrawW, cardDrawH);

  // Center fold crease line
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.setLineDashPattern([3, 2], 0);
  doc.line(8, halfH, pageW - 8, halfH);
  doc.setLineDashPattern([], 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("FOLD HERE FOR TWO-SIDED TABLE TENT STAND", pageW / 2, halfH - 2, { align: "center" });

  // Bottom panel (upright)
  doc.addImage(cardDataUrl, "PNG", xPos, halfH + 8, cardDrawW, cardDrawH);
  doc.save(`barcoder-table-tent-a4-${slug}.pdf`);
}

export async function buildQrStandeeSvg(config: QrStandeeConfig): Promise<string> {
  const theme = getStandeeTheme(config.themeId);
  const payload = buildStandeeQrPayload(config);
  const qrSvgRaw = await renderQRCodeSVG(payload, {
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  // Strip XML declaration and extract inner markup + viewBox
  const viewBoxMatch = qrSvgRaw.match(/viewBox="([^"]+)"/i);
  const qrViewBox = viewBoxMatch ? viewBoxMatch[1] : "0 0 41 41";
  const innerMatch = qrSvgRaw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const qrInner = innerMatch ? innerMatch[1] : "";

  const biz = sanitizeXml((config.businessName.trim() || "YOUR STORE NAME").toUpperCase());
  const headline = sanitizeXml(config.headline.trim() || "SCAN HERE");
  const subline = sanitizeXml(config.subline.trim() || "Scan with any smartphone camera");

  let detailBlock = "";
  if (config.templateId === "wifi_guest") {
    const ssid = sanitizeXml(config.wifiSsid.trim() || "Guest_WiFi");
    const passLabel = config.wifiEncryption === "nopass" ? "OPEN NETWORK" : "PASSWORD";
    const passValue = sanitizeXml(
      config.wifiEncryption === "nopass"
        ? "No password required"
        : config.wifiPassword || "********"
    );
    detailBlock = `
      <rect x="80" y="924" width="728" height="128" rx="20" fill="${theme.accentBg}" stroke="${theme.primary}" stroke-width="2.5"/>
      <text x="108" y="964" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="700" fill="#475569">NETWORK (SSID)</text>
      <text x="108" y="998" font-family="ui-monospace,monospace" font-size="26" font-weight="800" fill="#0f172a">${ssid}</text>
      <text x="108" y="1032" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="700" fill="#475569">${passLabel}</text>
      <text x="275" y="1032" font-family="ui-monospace,monospace" font-size="24" font-weight="800" fill="#0f172a">${passValue}</text>
    `;
  } else if (config.templateId === "whatsapp_order") {
    const phone = sanitizeXml(config.whatsappPhone.trim() || "+91 98765 43210");
    detailBlock = `
      <rect x="80" y="936" width="728" height="94" rx="20" fill="${theme.accentBg}" stroke="${theme.primary}" stroke-width="2.5"/>
      <text x="444" y="968" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="17" font-weight="700" fill="#475569">WHATSAPP NUMBER</text>
      <text x="444" y="1006" text-anchor="middle" font-family="ui-monospace,monospace" font-size="30" font-weight="800" fill="${theme.accentText}">${phone}</text>
    `;
  } else {
    const upi = sanitizeXml(config.upiId.trim() || "merchant@upi");
    detailBlock = `
      <rect x="80" y="936" width="728" height="94" rx="20" fill="${theme.accentBg}" stroke="${theme.primary}" stroke-width="2.5"/>
      <text x="444" y="968" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="17" font-weight="700" fill="#475569">UPI ID</text>
      <text x="444" y="1006" text-anchor="middle" font-family="ui-monospace,monospace" font-size="28" font-weight="800" fill="${theme.accentText}">${upi}</text>
    `;
  }

  const amountNum = Number(config.upiAmount.trim());
  const amountPill =
    config.templateId === "upi_counter" &&
    config.upiAmount.trim() &&
    Number.isFinite(amountNum) &&
    amountNum > 0
      ? `<rect x="314" y="362" width="260" height="46" rx="23" fill="${theme.accentBg}" stroke="${theme.primary}" stroke-width="2"/>
         <text x="444" y="392" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" fill="${theme.accentText}">Amount: ₹${amountNum.toFixed(2)}</text>`
      : "";

  const crop = config.showCropMarks
    ? `<rect x="14" y="14" width="860" height="1232" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="10 8"/>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 888 1260" width="888" height="1260">
  <defs>
    <linearGradient id="standeeGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.primary}"/>
      <stop offset="100%" stop-color="${theme.primaryDark}"/>
    </linearGradient>
    <clipPath id="cardClip">
      <rect x="34" y="34" width="820" height="1192" rx="36"/>
    </clipPath>
  </defs>
  <rect width="888" height="1260" fill="#ffffff"/>
  ${crop}
  <g clip-path="url(#cardClip)">
    <rect x="34" y="34" width="820" height="1192" fill="#ffffff"/>
    <rect x="34" y="34" width="820" height="298" fill="url(#standeeGrad)"/>
    <text x="444" y="162" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="24" font-weight="700" fill="rgba(255,255,255,0.9)">${biz}</text>
    <text x="444" y="252" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="46" font-weight="800" fill="#ffffff">${headline}</text>
    <rect x="34" y="332" width="820" height="10" fill="${theme.accentBg}"/>
    ${amountPill}
    <rect x="194" y="424" width="500" height="476" rx="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/>
    <svg x="220" y="438" width="448" height="448" viewBox="${qrViewBox}">${qrInner}</svg>
    ${detailBlock}
    <rect x="34" y="1106" width="820" height="120" fill="#f8fafc"/>
    <line x1="34" y1="1106" x2="854" y2="1106" stroke="#e2e8f0" stroke-width="2"/>
    <text x="444" y="1156" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="700" fill="#0f172a">${subline}</text>
    <text x="444" y="1194" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600" fill="#64748b">Printed cleanly with Barcoder Pro • 100% Private Local QR Engine</text>
  </g>
  <rect x="34" y="34" width="820" height="1192" rx="36" fill="none" stroke="${theme.primary}" stroke-width="4"/>
</svg>`;
}
