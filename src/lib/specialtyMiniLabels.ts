import { jsPDF } from "jspdf";

export type SpecialtyMiniTemplateId =
  | "jewelry_tag"
  | "apparel_hangtag"
  | "pharmacy_vial";

export interface SpecialtyMiniPresetMeta {
  id: SpecialtyMiniTemplateId;
  label: string;
  tagline: string;
  widthMm: number;
  heightMm: number;
  a4Cols: number;
  a4Rows: number;
  defaultStore: string;
  defaultTitle: string;
  defaultPrice: string;
  defaultFieldA: string;
  defaultFieldB: string;
  defaultFieldC: string;
  fieldALabel: string;
  fieldBLabel: string;
  fieldCLabel: string;
}

export interface SpecialtyMiniConfig {
  templateId: SpecialtyMiniTemplateId;
  storeName: string;
  itemTitle: string;
  priceText: string;
  fieldA: string; // Jewelry: Purity/Metal | Apparel: Size | Pharmacy: Dosage/Strength
  fieldB: string; // Jewelry: Net/Gross Wt | Apparel: Color/Style | Pharmacy: Batch No
  fieldC: string; // Jewelry: HUID / Stone | Apparel: Care/Fabric | Pharmacy: EXP Date
  showCutGuides: boolean;
  showHoleOrFold: boolean;
  copies: number;
}

export const SPECIALTY_MINI_PRESETS: SpecialtyMiniPresetMeta[] = [
  {
    id: "jewelry_tag",
    label: "Jewelry Flag Tag",
    tagline: "55 × 12 mm dumbbell/butterfly tag • Gold Wt, 916 Purity & HUID",
    widthMm: 55,
    heightMm: 12,
    a4Cols: 3,
    a4Rows: 18,
    defaultStore: "SHREE JEWELLERS",
    defaultTitle: "22K Gold Ring",
    defaultPrice: "Rs. 28,500",
    defaultFieldA: "22K 916",
    defaultFieldB: "Net 4.25g",
    defaultFieldC: "HUID A9K42P",
    fieldALabel: "Purity / Karat",
    fieldBLabel: "Weight (g)",
    fieldCLabel: "HUID / Stone",
  },
  {
    id: "apparel_hangtag",
    label: "Apparel Hang Tag",
    tagline: "40 × 70 mm boutique tag • Size, Style, Cotton Care & MRP",
    widthMm: 40,
    heightMm: 70,
    a4Cols: 4,
    a4Rows: 3,
    defaultStore: "URBAN LOOM",
    defaultTitle: "Slim Oxford Shirt",
    defaultPrice: "MRP $39.99",
    defaultFieldA: "SIZE: L (40)",
    defaultFieldB: "Navy Blue",
    defaultFieldC: "100% Cotton",
    fieldALabel: "Size",
    fieldBLabel: "Color / Fit",
    fieldCLabel: "Fabric / Care",
  },
  {
    id: "pharmacy_vial",
    label: "Pharmacy Vial Label",
    tagline: "38 × 25 mm blister & bottle label • Rx, Batch, EXP & MRP",
    widthMm: 38,
    heightMm: 25,
    a4Cols: 4,
    a4Rows: 9,
    defaultStore: "CAREPLUS PHARMA",
    defaultTitle: "Paracetamol 500mg",
    defaultPrice: "MRP Rs. 32.00",
    defaultFieldA: "1 Tab SOS",
    defaultFieldB: "B-4092",
    defaultFieldC: "EXP 08/2028",
    fieldALabel: "Dosage / Note",
    fieldBLabel: "Batch No",
    fieldCLabel: "EXP Date",
  },
];

export const DEFAULT_SPECIALTY_MINI_CONFIG: SpecialtyMiniConfig = {
  templateId: "jewelry_tag",
  storeName: "SHREE JEWELLERS",
  itemTitle: "22K Gold Ring",
  priceText: "Rs. 28,500",
  fieldA: "22K 916",
  fieldB: "Net 4.25g",
  fieldC: "HUID A9K42P",
  showCutGuides: true,
  showHoleOrFold: true,
  copies: 16,
};

const MM_PER_INCH = 25.4;

export function getMiniPresetMeta(id: SpecialtyMiniTemplateId): SpecialtyMiniPresetMeta {
  return (
    SPECIALTY_MINI_PRESETS.find((p) => p.id === id) ||
    SPECIALTY_MINI_PRESETS[0]
  );
}

export function encodeMiniTagQueryParams(
  config: SpecialtyMiniConfig
): Record<string, string> {
  return {
    mini: config.templateId,
    mst: config.storeName.trim().slice(0, 32),
    mtitle: config.itemTitle.trim().slice(0, 42),
    mprice: config.priceText.trim().slice(0, 24),
    ma: config.fieldA.trim().slice(0, 24),
    mb: config.fieldB.trim().slice(0, 24),
    mc: config.fieldC.trim().slice(0, 28),
  };
}

export function decodeMiniTagQueryParams(
  params: URLSearchParams
): Partial<SpecialtyMiniConfig> | null {
  const mini = (params.get("mini") || "").trim() as SpecialtyMiniTemplateId;
  if (!["jewelry_tag", "apparel_hangtag", "pharmacy_vial"].includes(mini)) {
    return null;
  }
  const meta = getMiniPresetMeta(mini);
  return {
    templateId: mini,
    storeName: params.get("mst") ?? meta.defaultStore,
    itemTitle: params.get("mtitle") ?? meta.defaultTitle,
    priceText: params.get("mprice") ?? meta.defaultPrice,
    fieldA: params.get("ma") ?? meta.defaultFieldA,
    fieldB: params.get("mb") ?? meta.defaultFieldB,
    fieldC: params.get("mc") ?? meta.defaultFieldC,
  };
}

function drawBarcodeContain(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement | null,
  fallbackText: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (source && source.width > 0 && source.height > 0) {
    const scale = Math.min(w / source.width, h / source.height);
    const dw = source.width * scale;
    const dh = source.height * scale;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = `700 ${Math.max(9, Math.min(18, h * 0.35)).toFixed(0)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fallbackText || "SKU-001", x + w / 2, y + h / 2, w);
  }
}

export function drawSingleMiniTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  config: SpecialtyMiniConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string
) {
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, w, h);

  if (config.showCutGuides) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.012);
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  if (config.templateId === "jewelry_tag") {
    // 55x12 mm Butterfly / Dumbbell wrap flag: Left info flag | Center fold | Right barcode flag
    const padX = w * 0.03;
    const padY = h * 0.08;
    const leftW = w * 0.45 - padX;
    const rightX = x + w * 0.54;
    const rightW = w * 0.43;

    if (config.showHoleOrFold) {
      // Fold center line & neck notch indicators
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = Math.max(1, h * 0.015);
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + padY * 0.5);
      ctx.lineTo(x + w * 0.5, y + h - padY * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Left Flag Text
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const sFont = Math.max(8, h * 0.16);
    ctx.font = `800 ${sFont.toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillText((config.storeName || "JEWELLERS").toUpperCase().slice(0, 18), x + padX, y + padY, leftW);

    const bFont = Math.max(8, h * 0.19);
    ctx.font = `800 ${bFont.toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillStyle = "#b45309";
    ctx.fillText(`${config.fieldA}  ${config.fieldB}`.trim(), x + padX, y + padY + sFont * 1.25, leftW);

    ctx.fillStyle = "#0f172a";
    ctx.font = `700 ${(h * 0.16).toFixed(1)}px Inter, Arial, sans-serif`;
    const bottomLeft = [config.fieldC, config.priceText].filter(Boolean).join(" • ");
    ctx.fillText(bottomLeft, x + padX, y + h - padY - h * 0.2, leftW);

    // Right Flag: Item Name + Barcode
    if (config.itemTitle.trim()) {
      ctx.fillStyle = "#334155";
      ctx.font = `700 ${(h * 0.145).toFixed(1)}px Inter, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(config.itemTitle.trim().slice(0, 22), rightX + rightW / 2, y + padY * 0.8, rightW);
    }
    const barTop = config.itemTitle.trim() ? y + padY + h * 0.19 : y + padY;
    const barH = Math.max(10, y + h - padY - barTop);
    drawBarcodeContain(ctx, barcodeSource, codeValue, rightX, barTop, rightW, barH);
  } else if (config.templateId === "apparel_hangtag") {
    // 40x70 mm Vertical Garment Hang Tag
    const padX = w * 0.08;
    const padY = h * 0.05;
    const innerW = w - padX * 2;
    let cy = y + padY;

    if (config.showHoleOrFold) {
      const holeR = Math.max(4, w * 0.045);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = Math.max(1, w * 0.01);
      ctx.beginPath();
      ctx.arc(x + w / 2, cy + holeR, holeR, 0, Math.PI * 2);
      ctx.stroke();
      cy += holeR * 2.5;
    }

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `900 ${(w * 0.09).toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillText((config.storeName || "BOUTIQUE").toUpperCase(), x + w / 2, cy, innerW);
    cy += w * 0.13;

    // Divider
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = Math.max(1, w * 0.008);
    ctx.beginPath();
    ctx.moveTo(x + padX, cy);
    ctx.lineTo(x + w - padX, cy);
    ctx.stroke();
    cy += h * 0.03;

    // Product Title
    ctx.fillStyle = "#1e293b";
    ctx.font = `700 ${(w * 0.072).toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillText((config.itemTitle || "Apparel Item").slice(0, 26), x + w / 2, cy, innerW);
    cy += h * 0.07;

    // Size Pill Box
    if (config.fieldA.trim()) {
      const boxH = h * 0.095;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(x + padX * 1.4, cy, w - padX * 2.8, boxH);
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${(w * 0.082).toFixed(1)}px Inter, Arial, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.fillText(config.fieldA.trim().toUpperCase(), x + w / 2, cy + boxH / 2, w - padX * 3.2);
      ctx.textBaseline = "top";
      cy += boxH + h * 0.035;
    }

    // Color & Fabric Care
    ctx.fillStyle = "#475569";
    ctx.font = `600 ${(w * 0.062).toFixed(1)}px Inter, Arial, sans-serif`;
    if (config.fieldB.trim()) {
      ctx.fillText(config.fieldB.trim(), x + w / 2, cy, innerW);
      cy += h * 0.055;
    }
    if (config.fieldC.trim()) {
      ctx.fillText(config.fieldC.trim(), x + w / 2, cy, innerW);
      cy += h * 0.055;
    }

    // Price
    const priceH = h * 0.08;
    const barZoneH = Math.max(24, y + h - padY - (cy + priceH + h * 0.02));
    if (config.priceText.trim()) {
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 ${(w * 0.095).toFixed(1)}px Inter, Arial, sans-serif`;
      ctx.fillText(config.priceText.trim(), x + w / 2, cy + h * 0.015, innerW);
      cy += priceH;
    }

    drawBarcodeContain(
      ctx,
      barcodeSource,
      codeValue,
      x + padX * 0.8,
      cy,
      w - padX * 1.6,
      Math.max(18, Math.min(barZoneH, y + h - padY - cy))
    );
  } else {
    // Pharmacy Vial / Blister Mini Label (38x25 mm)
    const padX = w * 0.06;
    const padY = h * 0.07;
    const innerW = w - padX * 2;
    let cy = y + padY;

    // Header bar
    const hdrH = h * 0.17;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x, y, w, hdrH);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${(h * 0.09).toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillText((config.storeName || "PHARMACY").toUpperCase().slice(0, 20), x + padX, y + hdrH / 2, innerW * 0.72);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fde047";
    ctx.fillText(config.priceText.trim().slice(0, 14), x + w - padX, y + hdrH / 2, innerW * 0.35);

    cy = y + hdrH + padY * 0.5;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 ${(h * 0.115).toFixed(1)}px Inter, Arial, sans-serif`;
    ctx.fillText((config.itemTitle || "Medication").slice(0, 28), x + padX, cy, innerW);
    cy += h * 0.135;

    ctx.fillStyle = "#dc2626";
    ctx.font = `700 ${(h * 0.085).toFixed(1)}px Inter, Arial, sans-serif`;
    const metaLine = [config.fieldA, config.fieldB, config.fieldC].filter(Boolean).join(" • ");
    ctx.fillText(metaLine, x + padX, cy, innerW);
    cy += h * 0.115;

    const barH = Math.max(14, y + h - padY * 0.5 - cy);
    drawBarcodeContain(ctx, barcodeSource, codeValue, x + padX, cy, innerW, barH);
  }

  ctx.restore();
}

export function renderMiniTagPreviewCanvas(
  canvas: HTMLCanvasElement,
  config: SpecialtyMiniConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string
) {
  const meta = getMiniPresetMeta(config.templateId);
  const maxW = 480;
  const maxH = 270;
  const pad = 16;
  const scale = Math.min((maxW - pad * 2) / meta.widthMm, (maxH - pad * 2) / meta.heightMm);
  const tagW = Math.round(meta.widthMm * scale);
  const tagH = Math.round(meta.heightMm * scale);

  canvas.width = tagW + pad * 2;
  canvas.height = tagH + pad * 2;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  drawSingleMiniTag(ctx, pad, pad, tagW, tagH, config, barcodeSource, codeValue);
  ctx.restore();
}

export async function exportMiniTagThermalPdf(
  config: SpecialtyMiniConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string
): Promise<{ filename: string; pages: number }> {
  const meta = getMiniPresetMeta(config.templateId);
  const pxPerMm = 300 / MM_PER_INCH;
  const c = document.createElement("canvas");
  c.width = Math.max(240, Math.round(meta.widthMm * pxPerMm));
  c.height = Math.max(120, Math.round(meta.heightMm * pxPerMm));
  const ctx = c.getContext("2d");
  if (ctx) {
    drawSingleMiniTag(ctx, 0, 0, c.width, c.height, config, barcodeSource, codeValue);
  }
  const imgUrl = c.toDataURL("image/png");

  const orient = meta.widthMm > meta.heightMm ? "landscape" : "portrait";
  const pdf = new jsPDF({
    orientation: orient,
    unit: "mm",
    format: [meta.widthMm, meta.heightMm],
    compress: true,
  });

  const copies = Math.max(1, Math.min(100, Math.floor(config.copies)));
  for (let i = 0; i < copies; i++) {
    if (i > 0) pdf.addPage([meta.widthMm, meta.heightMm], orient);
    pdf.addImage(imgUrl, "PNG", 0, 0, meta.widthMm, meta.heightMm, undefined, "FAST");
  }

  const filename = `${config.templateId}-${meta.widthMm}x${meta.heightMm}mm-thermal.pdf`;
  pdf.save(filename);
  return { filename, pages: copies };
}

export async function exportMiniTagA4Pdf(
  config: SpecialtyMiniConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string
): Promise<{ filename: string; pages: number }> {
  const meta = getMiniPresetMeta(config.templateId);
  const pxPerMm = 300 / MM_PER_INCH;
  const c = document.createElement("canvas");
  c.width = Math.max(240, Math.round(meta.widthMm * pxPerMm));
  c.height = Math.max(120, Math.round(meta.heightMm * pxPerMm));
  const ctx = c.getContext("2d");
  if (ctx) {
    drawSingleMiniTag(ctx, 0, 0, c.width, c.height, config, barcodeSource, codeValue);
  }
  const imgUrl = c.toDataURL("image/png");

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageW = 210;
  const pageH = 297;
  const cols = meta.a4Cols;
  const rows = meta.a4Rows;
  const gapX = 4;
  const gapY = 3;
  const gridW = cols * meta.widthMm + (cols - 1) * gapX;
  const gridH = rows * meta.heightMm + (rows - 1) * gapY;
  const startX = Math.max(6, (pageW - gridW) / 2);
  const startY = Math.max(8, (pageH - gridH) / 2);

  const copies = Math.max(1, Math.min(120, Math.floor(config.copies)));
  const perPage = cols * rows;
  const totalPages = Math.ceil(copies / perPage);

  let printed = 0;
  for (let page = 0; page < totalPages; page++) {
    if (page > 0) pdf.addPage("a4", "portrait");
    for (let r = 0; r < rows && printed < copies; r++) {
      for (let col = 0; col < cols && printed < copies; col++) {
        const px = startX + col * (meta.widthMm + gapX);
        const py = startY + r * (meta.heightMm + gapY);
        pdf.addImage(imgUrl, "PNG", px, py, meta.widthMm, meta.heightMm, undefined, "FAST");
        printed++;
      }
    }
  }

  const filename = `${config.templateId}-a4-sheet-${copies}labels.pdf`;
  pdf.save(filename);
  return { filename, pages: totalPages };
}

export function downloadMiniTagPng(
  config: SpecialtyMiniConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string
): string {
  const meta = getMiniPresetMeta(config.templateId);
  const pxPerMm = 300 / MM_PER_INCH;
  const c = document.createElement("canvas");
  c.width = Math.max(300, Math.round(meta.widthMm * pxPerMm));
  c.height = Math.max(150, Math.round(meta.heightMm * pxPerMm));
  const ctx = c.getContext("2d");
  if (ctx) {
    drawSingleMiniTag(ctx, 0, 0, c.width, c.height, config, barcodeSource, codeValue);
  }
  const filename = `${config.templateId}-${meta.widthMm}x${meta.heightMm}mm-300dpi.png`;
  const link = document.createElement("a");
  link.download = filename;
  link.href = c.toDataURL("image/png");
  link.click();
  return filename;
}
