import { getJsPDF, renderJsBarcode } from "./dynamicEngines";

export type ShippingPaymentMode = "PREPAID" | "COD";

export interface ShippingLabelConfig {
  carrierName: string;
  paymentMode: ShippingPaymentMode;
  codAmount: string;
  trackingNumber: string;
  orderId: string;
  shipDate: string;
  weight: string;
  dimensions: string;
  packageCount: string;
  contentsNote: string;
  fragile: boolean;
  toName: string;
  toPhone: string;
  toAddress: string;
  toCityState: string;
  toPostalCode: string;
  fromName: string;
  fromPhone: string;
  fromAddress: string;
}

export const DEFAULT_SHIPPING_LABEL_CONFIG: ShippingLabelConfig = {
  carrierName: "EXPRESS COURIER",
  paymentMode: "PREPAID",
  codAmount: "",
  trackingNumber: "AWB20261219001",
  orderId: "ORD-10482",
  shipDate: new Date().toISOString().slice(0, 10),
  weight: "0.5 kg",
  dimensions: "20x15x10 cm",
  packageCount: "1 of 1",
  contentsNote: "Packaged Retail Goods",
  fragile: false,
  toName: "Sample Receiver",
  toPhone: "+91 00000 00000",
  toAddress: "Sample Address, Block A",
  toCityState: "Sample City, State",
  toPostalCode: "000000",
  fromName: "Your Store / Warehouse",
  fromPhone: "+91 00000 00000",
  fromAddress: "Sample Warehouse Address, Sample City",
};

function sanitizeFileSlug(val: string): string {
  const cleaned = val
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return cleaned || "shipping-label";
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const rawParagraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of rawParagraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length >= maxLines) return lines;
      }
    }
    lines.push(current);
    if (lines.length >= maxLines) return lines;
  }

  return lines.slice(0, maxLines);
}

/**
 * Renders a crisp thermal-printer-safe 4×6 inch (100 × 150 mm) shipping label on canvas.
 * Pure black-on-white high-contrast geometry maximizes 203/300 DPI direct thermal sharpness.
 */
export async function renderShippingLabelCanvas(
  canvas: HTMLCanvasElement,
  config: ShippingLabelConfig,
  width = 800,
  height = 1200
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = width;
  canvas.height = height;
  const s = width / 800;

  // White thermal stock background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const m = Math.round(24 * s);
  const innerW = width - m * 2;
  const innerH = height - m * 2;

  // Outer crisp frame
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, 4 * s);
  ctx.strokeRect(m, m, innerW, innerH);

  let y = m;

  // 1. Header Band: Carrier + Payment Mode Badge (COD / PREPAID)
  const headerH = Math.round(122 * s);
  const badgeW = Math.round(270 * s);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#000000";
  ctx.font = `900 ${Math.round(34 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  const carrier = (config.carrierName.trim() || "EXPRESS COURIER").toUpperCase();
  ctx.fillText(carrier, m + 22 * s, y + 44 * s, innerW - badgeW - 36 * s);

  ctx.font = `700 ${Math.round(18 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#334155";
  const subMeta = `DATE: ${config.shipDate || new Date().toISOString().slice(0, 10)}   •   PKG: ${config.packageCount.trim() || "1 of 1"}`;
  ctx.fillText(subMeta, m + 22 * s, y + 86 * s, innerW - badgeW - 36 * s);

  // Payment Mode Badge
  const badgeX = m + innerW - badgeW;
  if (config.paymentMode === "COD") {
    ctx.fillStyle = "#000000";
    ctx.fillRect(badgeX, y, badgeW, headerH);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `900 ${Math.round(38 * s)}px Inter, system-ui, -apple-system, sans-serif`;
    const hasAmt = config.codAmount.trim().length > 0;
    ctx.fillText("COD", badgeX + badgeW / 2, y + (hasAmt ? 44 : 61) * s);
    if (hasAmt) {
      ctx.font = `800 ${Math.round(24 * s)}px Inter, system-ui, -apple-system, sans-serif`;
      ctx.fillText(
        `COLLECT ₹${config.codAmount.trim()}`,
        badgeX + badgeW / 2,
        y + 88 * s,
        badgeW - 20 * s
      );
    }
  } else {
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(badgeX, y, badgeW, headerH);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.beginPath();
    ctx.moveTo(badgeX, y);
    ctx.lineTo(badgeX, y + headerH);
    ctx.stroke();

    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.font = `900 ${Math.round(36 * s)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("PREPAID", badgeX + badgeW / 2, y + 48 * s);
    ctx.font = `700 ${Math.round(16 * s)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("DO NOT COLLECT CASH", badgeX + badgeW / 2, y + 86 * s, badgeW - 18 * s);
  }

  y += headerH;
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, 4 * s);
  ctx.beginPath();
  ctx.moveTo(m, y);
  ctx.lineTo(m + innerW, y);
  ctx.stroke();

  // 2. Ship To (Customer) + Large Scannable Routing PIN
  const shipToH = Math.round(340 * s);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#000000";
  ctx.font = `800 ${Math.round(19 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText("SHIP TO (DELIVERY ADDRESS):", m + 22 * s, y + 20 * s);

  if (config.fragile) {
    const fW = Math.round(180 * s);
    const fH = Math.round(34 * s);
    ctx.fillStyle = "#000000";
    ctx.fillRect(m + innerW - fW - 20 * s, y + 16 * s, fW, fH);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(18 * s)}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillText("FRAGILE", m + innerW - fW / 2 - 20 * s, y + 33 * s);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#000000";
  ctx.font = `900 ${Math.round(36 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText(config.toName.trim() || "Customer Name", m + 22 * s, y + 58 * s, innerW - 44 * s);

  ctx.font = `600 ${Math.round(25 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#1e293b";
  const addrLines = wrapTextLines(
    ctx,
    config.toAddress.trim() || "Street Address",
    innerW - 44 * s,
    3
  );
  let addrY = y + 108 * s;
  for (const line of addrLines) {
    ctx.fillText(line, m + 22 * s, addrY, innerW - 44 * s);
    addrY += Math.round(31 * s);
  }

  ctx.font = `800 ${Math.round(26 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#000000";
  ctx.fillText(config.toCityState.trim() || "City, State", m + 22 * s, y + 210 * s, innerW - 44 * s);

  // Big PIN / ZIP & Phone Strip
  ctx.font = `900 ${Math.round(42 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(
    `PIN: ${config.toPostalCode.trim() || "000000"}`,
    m + 22 * s,
    y + 258 * s,
    innerW - 300 * s
  );

  ctx.textAlign = "right";
  ctx.font = `700 ${Math.round(22 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillStyle = "#0f172a";
  ctx.fillText(
    `PH: ${config.toPhone.trim() || "-"}`,
    m + innerW - 22 * s,
    y + 272 * s,
    Math.round(280 * s)
  );

  y += shipToH;
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, 4 * s);
  ctx.beginPath();
  ctx.moveTo(m, y);
  ctx.lineTo(m + innerW, y);
  ctx.stroke();

  // 3. Order Metadata Grid (Order ID | Weight | Dimensions)
  const metaH = Math.round(108 * s);
  const col1W = Math.round(innerW * 0.44);
  const col2W = Math.round(innerW * 0.26);

  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  ctx.beginPath();
  ctx.moveTo(m + col1W, y);
  ctx.lineTo(m + col1W, y + metaH);
  ctx.moveTo(m + col1W + col2W, y);
  ctx.lineTo(m + col1W + col2W, y + metaH);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#475569";
  ctx.font = `800 ${Math.round(16 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText("ORDER ID", m + 18 * s, y + 18 * s);
  ctx.fillText("WEIGHT", m + col1W + 18 * s, y + 18 * s);
  ctx.fillText("DIMENSIONS", m + col1W + col2W + 18 * s, y + 18 * s);

  ctx.fillStyle = "#000000";
  ctx.font = `900 ${Math.round(26 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(config.orderId.trim() || "ORD-0001", m + 18 * s, y + 50 * s, col1W - 32 * s);
  ctx.fillText(config.weight.trim() || "-", m + col1W + 18 * s, y + 50 * s, col2W - 32 * s);
  ctx.font = `800 ${Math.round(22 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(
    config.dimensions.trim() || "-",
    m + col1W + col2W + 18 * s,
    y + 52 * s,
    innerW - col1W - col2W - 32 * s
  );

  y += metaH;
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, 4 * s);
  ctx.beginPath();
  ctx.moveTo(m, y);
  ctx.lineTo(m + innerW, y);
  ctx.stroke();

  // 4. Primary AWB / Tracking Code 128 Barcode Zone
  const bcZoneH = Math.round(320 * s);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#334155";
  ctx.font = `800 ${Math.round(18 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText("AWB / TRACKING BARCODE", width / 2, y + 20 * s);

  const awbValue = (config.trackingNumber.trim() || "AWB000000001").toUpperCase();
  const bcCanvas = document.createElement("canvas");
  await renderJsBarcode(bcCanvas, awbValue, {
    format: "CODE128",
    lineColor: "#000000",
    background: "#ffffff",
    width: 3,
    height: 150,
    displayValue: false,
    margin: 12,
  });

  const maxBcW = innerW - Math.round(64 * s);
  const maxBcH = Math.round(190 * s);
  const ratio = bcCanvas.width > 0 && bcCanvas.height > 0 ? bcCanvas.width / bcCanvas.height : 3;
  let drawW = maxBcW;
  let drawH = drawW / ratio;
  if (drawH > maxBcH) {
    drawH = maxBcH;
    drawW = drawH * ratio;
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bcCanvas, (width - drawW) / 2, y + 54 * s, drawW, drawH);
  ctx.imageSmoothingEnabled = true;

  ctx.fillStyle = "#000000";
  ctx.font = `900 ${Math.round(30 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(awbValue, width / 2, y + 258 * s, innerW - 40 * s);

  y += bcZoneH;
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, 4 * s);
  ctx.beginPath();
  ctx.moveTo(m, y);
  ctx.lineTo(m + innerW, y);
  ctx.stroke();

  // 5. Ship From (Return Address) & Contents Footer
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#475569";
  ctx.font = `800 ${Math.round(17 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText("SHIP FROM / RETURN ADDRESS:", m + 22 * s, y + 20 * s);

  ctx.fillStyle = "#000000";
  ctx.font = `800 ${Math.round(24 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText(config.fromName.trim() || "Seller Warehouse", m + 22 * s, y + 48 * s, innerW - 44 * s);

  ctx.font = `600 ${Math.round(20 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#1e293b";
  const fromLines = wrapTextLines(
    ctx,
    config.fromAddress.trim() || "Return Address",
    innerW - 44 * s,
    2
  );
  let fY = y + 82 * s;
  for (const line of fromLines) {
    ctx.fillText(line, m + 22 * s, fY, innerW - 44 * s);
    fY += Math.round(26 * s);
  }

  ctx.font = `700 ${Math.round(19 * s)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillStyle = "#0f172a";
  ctx.fillText(`PH: ${config.fromPhone.trim() || "-"}`, m + 22 * s, y + 142 * s, innerW - 44 * s);

  // Bottom contents strip
  const bottomBarH = Math.round(64 * s);
  const bottomBarY = m + innerH - bottomBarH;
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(m + 2, bottomBarY, innerW - 4, bottomBarH - 2);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(1.5, 2 * s);
  ctx.beginPath();
  ctx.moveTo(m, bottomBarY);
  ctx.lineTo(m + innerW, bottomBarY);
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 ${Math.round(17 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText(
    `CONTENTS: ${config.contentsNote.trim() || "Standard Parcel"}`,
    m + 20 * s,
    bottomBarY + bottomBarH / 2,
    innerW - 220 * s
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "#475569";
  ctx.font = `700 ${Math.round(14 * s)}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillText("BARCODER PRO 4x6", m + innerW - 18 * s, bottomBarY + bottomBarH / 2);
}

export async function exportShippingLabelPdf(config: ShippingLabelConfig): Promise<void> {
  const JsPDFClass = await getJsPDF();
  if (!JsPDFClass) throw new Error("PDF engine unavailable");

  const canvas = document.createElement("canvas");
  await renderShippingLabelCanvas(canvas, config, 800, 1200);
  const dataUrl = canvas.toDataURL("image/png");

  // Exact 4x6 inch / 100x150 mm thermal label stock
  const pdf = new JsPDFClass({
    orientation: "portrait",
    unit: "mm",
    format: [100, 150],
  });
  pdf.addImage(dataUrl, "PNG", 0, 0, 100, 150);
  const slug = sanitizeFileSlug(config.trackingNumber || config.orderId);
  pdf.save(`barcoder-4x6-shipping-${slug}.pdf`);
}

export async function downloadShippingLabelPng(config: ShippingLabelConfig): Promise<void> {
  const canvas = document.createElement("canvas");
  await renderShippingLabelCanvas(canvas, config, 800, 1200);
  const url = canvas.toDataURL("image/png");
  const slug = sanitizeFileSlug(config.trackingNumber || config.orderId);
  const a = document.createElement("a");
  a.href = url;
  a.download = `barcoder-4x6-shipping-${slug}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function zplSafe(val: string): string {
  return val.replace(/[\^~]/g, " ").replace(/\r?\n/g, " ").trim();
}

/**
 * Generates standard 203 DPI Zebra ZPL II (4x6 in / 812 x 1218 dots) raw thermal script.
 */
export function buildShippingLabelZpl(config: ShippingLabelConfig): string {
  const carrier = zplSafe(config.carrierName || "EXPRESS COURIER").toUpperCase();
  const payLine =
    config.paymentMode === "COD"
      ? `COD ${config.codAmount.trim() ? `Rs.${zplSafe(config.codAmount)}` : ""}`.trim()
      : "PREPAID";
  const awb = zplSafe(config.trackingNumber || "AWB000000001").toUpperCase();
  const toName = zplSafe(config.toName || "Customer Name");
  const toAddr = zplSafe(config.toAddress || "");
  const toCity = zplSafe(config.toCityState || "");
  const pin = zplSafe(config.toPostalCode || "");
  const toPh = zplSafe(config.toPhone || "");
  const fromName = zplSafe(config.fromName || "Seller");
  const fromAddr = zplSafe(config.fromAddress || "");
  const fromPh = zplSafe(config.fromPhone || "");
  const orderId = zplSafe(config.orderId || "ORD-0001");
  const weight = zplSafe(config.weight || "-");
  const dims = zplSafe(config.dimensions || "-");

  return [
    "^XA",
    "^PW812",
    "^LL1218",
    "^LH0,0",
    "^FO24,24^GB764,1170,4^FS",
    `^FO44,54^A0N,38,38^FD${carrier}^FS`,
    `^FO44,102^A0N,22,22^FDDATE: ${zplSafe(config.shipDate)}  PKG: ${zplSafe(config.packageCount)}^FS`,
    config.paymentMode === "COD"
      ? `^FO518,24^GB270,122,122^FS^FR^FO530,66^A0N,40,40^FB246,1,0,C^FD${payLine}^FS`
      : `^FO518,24^GB270,122,3^FS^FO530,66^A0N,40,40^FB246,1,0,C^FD${payLine}^FS`,
    "^FO24,146^GB764,4,4^FS",
    "^FO44,168^A0N,22,22^FDSHIP TO:^FS",
    `^FO44,200^A0N,40,40^FD${toName}^FS`,
    `^FO44,252^A0N,28,28^FB724,3,6,L^FD${toAddr}\\n${toCity}^FS`,
    `^FO44,394^A0N,44,44^FDPIN: ${pin}^FS`,
    `^FO440,406^A0N,24,24^FDPH: ${toPh}^FS`,
    "^FO24,474^GB764,4,4^FS",
    `^FO44,498^A0N,20,20^FDORDER ID^FS^FO44,528^A0N,30,30^FD${orderId}^FS`,
    `^FO370,498^A0N,20,20^FDWEIGHT^FS^FO370,528^A0N,30,30^FD${weight}^FS`,
    `^FO570,498^A0N,20,20^FDDIMS^FS^FO570,528^A0N,26,26^FD${dims}^FS`,
    "^FO24,588^GB764,4,4^FS",
    "^FO44,616^A0N,22,22^FDAWB / TRACKING BARCODE^FS",
    `^FO90,656^BY3,3,170^BCN,170,Y,N,N^FD${awb}^FS`,
    "^FO24,908^GB764,4,4^FS",
    "^FO44,932^A0N,22,22^FDSHIP FROM / RETURN:^FS",
    `^FO44,964^A0N,28,28^FD${fromName}^FS`,
    `^FO44,1000^A0N,22,22^FB724,2,6,L^FD${fromAddr}^FS`,
    `^FO44,1068^A0N,22,22^FDPH: ${fromPh}^FS`,
    `^FO44,1134^A0N,22,22^FDCONTENTS: ${zplSafe(config.contentsNote || "Standard Parcel")}^FS`,
    "^XZ",
  ].join("\n");
}
