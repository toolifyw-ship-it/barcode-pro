import { jsPDF } from "jspdf";

export type ThermalUnit = "mm" | "in";

export type ThermalRollPresetId =
  | "50x25"
  | "38x25"
  | "40x30"
  | "50x38"
  | "75x50"
  | "100x50"
  | "100x150"
  | "custom";

export type ThermalPrinterProfileId =
  | "zebra"
  | "tsc"
  | "xprinter"
  | "rongta"
  | "dymo";

export interface ThermalRollPreset {
  id: Exclude<ThermalRollPresetId, "custom">;
  label: string;
  sublabel: string;
  widthMm: number;
  heightMm: number;
  recommendedAcross: number;
  defaultGapXMm: number;
  defaultGapYMm: number;
}

export interface ThermalPrinterProfile {
  id: ThermalPrinterProfileId;
  name: string;
  language: "ZPL II" | "TSPL";
  dpi: 203 | 300;
  tip: string;
}

export interface ThermalRollConfig {
  presetId: ThermalRollPresetId;
  unit: ThermalUnit;
  widthMm: number;
  heightMm: number;
  columnsAcross: number;
  copies: number;
  gapXMm: number;
  gapYMm: number;
  marginMm: number;
  printerProfile: ThermalPrinterProfileId;
  rotate90: boolean;
  showTitle: boolean;
  productTitle: string;
  showPrice: boolean;
  priceText: string;
  showCutGuides: boolean;
}

export const THERMAL_ROLL_PRESETS: ThermalRollPreset[] = [
  {
    id: "50x25",
    label: "50 × 25 mm",
    sublabel: "2 × 1 in Retail",
    widthMm: 50,
    heightMm: 25,
    recommendedAcross: 2,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "38x25",
    label: "38 × 25 mm",
    sublabel: "1.5 × 1 in Mini",
    widthMm: 38,
    heightMm: 25,
    recommendedAcross: 2,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "40x30",
    label: "40 × 30 mm",
    sublabel: "Compact Shop",
    widthMm: 40,
    heightMm: 30,
    recommendedAcross: 2,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "50x38",
    label: "50 × 38 mm",
    sublabel: "2 × 1.5 in Shelf",
    widthMm: 50,
    heightMm: 38,
    recommendedAcross: 2,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "75x50",
    label: "75 × 50 mm",
    sublabel: "3 × 2 in Carton",
    widthMm: 75,
    heightMm: 50,
    recommendedAcross: 1,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "100x50",
    label: "100 × 50 mm",
    sublabel: "4 × 2 in Box",
    widthMm: 100,
    heightMm: 50,
    recommendedAcross: 1,
    defaultGapXMm: 2,
    defaultGapYMm: 3,
  },
  {
    id: "100x150",
    label: "100 × 150 mm",
    sublabel: "4 × 6 in Courier",
    widthMm: 100,
    heightMm: 150,
    recommendedAcross: 1,
    defaultGapXMm: 0,
    defaultGapYMm: 3,
  },
];

export const THERMAL_PRINTER_PROFILES: ThermalPrinterProfile[] = [
  {
    id: "zebra",
    name: "Zebra (ZD / GK)",
    language: "ZPL II",
    dpi: 203,
    tip: "Set Media Tracking to Web Sensing (Gap) and 100% Actual Size scale.",
  },
  {
    id: "tsc",
    name: "TSC (TE / TTP)",
    language: "TSPL",
    dpi: 203,
    tip: "Calibrate gap sensor before printing multi-column rolls.",
  },
  {
    id: "xprinter",
    name: "Xprinter (XP-365B / 420B)",
    language: "TSPL",
    dpi: 203,
    tip: "Disable Fit-to-Page in Chrome/PDF viewer to keep bars razor-sharp.",
  },
  {
    id: "rongta",
    name: "Rongta / TVS LP",
    language: "TSPL",
    dpi: 203,
    tip: "Match stock width to Roll Total Width below for zero horizontal drift.",
  },
  {
    id: "dymo",
    name: "DYMO / Brother QL",
    language: "ZPL II",
    dpi: 300,
    tip: "Use 1 label across and 300 DPI PNG or exact-size PDF export.",
  },
];

export const DEFAULT_THERMAL_ROLL_CONFIG: ThermalRollConfig = {
  presetId: "50x25",
  unit: "mm",
  widthMm: 50,
  heightMm: 25,
  columnsAcross: 1,
  copies: 20,
  gapXMm: 2,
  gapYMm: 3,
  marginMm: 2,
  printerProfile: "xprinter",
  rotate90: false,
  showTitle: true,
  productTitle: "",
  showPrice: false,
  priceText: "",
  showCutGuides: false,
};

const MM_PER_INCH = 25.4;

export function mmToUnit(mm: number, unit: ThermalUnit): string {
  if (unit === "in") {
    return (mm / MM_PER_INCH).toFixed(2);
  }
  return Math.round(mm * 10) / 10 === Math.round(mm)
    ? String(Math.round(mm))
    : mm.toFixed(1);
}

export function unitToMm(val: number, unit: ThermalUnit): number {
  const numeric = Number.isFinite(val) ? val : 0;
  const rawMm = unit === "in" ? numeric * MM_PER_INCH : numeric;
  return Math.min(220, Math.max(15, Math.round(rawMm * 10) / 10));
}

export function getEffectiveLabelSize(config: ThermalRollConfig): {
  labelW: number;
  labelH: number;
  rowW: number;
  rowH: number;
  totalRows: number;
} {
  const labelW = Math.max(15, Math.min(220, config.widthMm));
  const labelH = Math.max(12, Math.min(300, config.heightMm));
  const cols = Math.max(1, Math.min(4, Math.floor(config.columnsAcross)));
  const gapX = cols > 1 ? Math.max(0, Math.min(15, config.gapXMm)) : 0;
  const rowW = labelW * cols + gapX * (cols - 1);
  const rowH = labelH;
  const totalCopies = Math.max(1, Math.min(200, Math.floor(config.copies)));
  const totalRows = Math.ceil(totalCopies / cols);
  return { labelW, labelH, rowW, rowH, totalRows };
}

export function drawSingleThermalCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  config: ThermalRollConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string,
  foregroundColor: string,
  backgroundColor: string
) {
  ctx.save();
  ctx.fillStyle = backgroundColor || "#ffffff";
  ctx.fillRect(x, y, w, h);

  if (config.showCutGuides) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.01);
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.setLineDash([]);
  }

  // Optional 90-degree rotation inside the label bounds
  let drawW = w;
  let drawH = h;
  if (config.rotate90) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-h / 2, -w / 2);
    drawW = h;
    drawH = w;
  } else {
    ctx.translate(x, y);
  }

  const padRatio = Math.min(0.16, Math.max(0.03, config.marginMm / Math.max(15, config.widthMm)));
  const padX = Math.max(4, drawW * padRatio);
  const padY = Math.max(3, drawH * padRatio);

  const innerX = padX;
  const innerW = Math.max(10, drawW - padX * 2);
  let cursorY = padY;
  let bottomLimit = drawH - padY;

  const ink = foregroundColor || "#000000";
  const hasTitle = config.showTitle && config.productTitle.trim().length > 0;
  const hasPrice = config.showPrice && config.priceText.trim().length > 0;

  if (hasTitle) {
    const titleSize = Math.max(8, Math.min(drawH * 0.145, innerW * 0.085));
    ctx.fillStyle = ink;
    ctx.font = `700 ${titleSize.toFixed(1)}px Inter, "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const text = config.productTitle.trim().slice(0, 42);
    ctx.fillText(text, drawW / 2, cursorY, innerW);
    cursorY += titleSize * 1.28;
  }

  if (hasPrice) {
    const priceSize = Math.max(8, Math.min(drawH * 0.155, innerW * 0.095));
    ctx.fillStyle = ink;
    ctx.font = `800 ${priceSize.toFixed(1)}px Inter, "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    const price = config.priceText.trim().slice(0, 28);
    ctx.fillText(price, drawW / 2, bottomLimit, innerW);
    bottomLimit -= priceSize * 1.22;
  }

  const availH = Math.max(12, bottomLimit - cursorY);

  if (barcodeSource && barcodeSource.width > 0 && barcodeSource.height > 0) {
    const scale = Math.min(innerW / barcodeSource.width, availH / barcodeSource.height);
    const imgW = barcodeSource.width * scale;
    const imgH = barcodeSource.height * scale;
    const imgX = innerX + (innerW - imgW) / 2;
    const imgY = cursorY + (availH - imgH) / 2;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(barcodeSource, imgX, imgY, imgW, imgH);
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = `600 ${Math.max(9, drawH * 0.11).toFixed(1)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(codeValue || "BARCODE", drawW / 2, cursorY + availH / 2, innerW);
  }

  ctx.restore();
}

export function renderThermalRollPreviewCanvas(
  canvas: HTMLCanvasElement,
  config: ThermalRollConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string,
  foregroundColor: string,
  backgroundColor: string
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { labelW, labelH, rowW, rowH } = getEffectiveLabelSize(config);
  const cols = Math.max(1, Math.min(4, Math.floor(config.columnsAcross)));
  const gapX = cols > 1 ? Math.max(0, Math.min(15, config.gapXMm)) : 0;

  const maxCanvasW = 540;
  const maxCanvasH = 260;
  const outerPad = 18;
  const usableW = maxCanvasW - outerPad * 2;
  const usableH = maxCanvasH - outerPad * 2;

  const scale = Math.min(usableW / rowW, usableH / rowH);
  const drawRowW = Math.round(rowW * scale);
  const drawRowH = Math.round(rowH * scale);

  canvas.width = drawRowW + outerPad * 2;
  canvas.height = drawRowH + outerPad * 2;

  // Backing liner strip
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Liner subtle hatch dots
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, canvas.width - 1, canvas.height - 1);

  for (let c = 0; c < cols; c++) {
    const cx = outerPad + c * (labelW + gapX) * scale;
    const cy = outerPad;
    const cw = labelW * scale;
    const ch = labelH * scale;

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = backgroundColor || "#ffffff";
    ctx.fillRect(cx, cy, cw, ch);
    ctx.restore();

    drawSingleThermalCell(
      ctx,
      cx,
      cy,
      cw,
      ch,
      config,
      barcodeSource,
      codeValue,
      foregroundColor,
      backgroundColor
    );

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);
  }
}

export async function exportThermalRollPdf(
  config: ThermalRollConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string,
  foregroundColor: string,
  backgroundColor: string
): Promise<{ pages: number; filename: string }> {
  const { labelW, labelH, rowW, rowH, totalRows } = getEffectiveLabelSize(config);
  const cols = Math.max(1, Math.min(4, Math.floor(config.columnsAcross)));
  const gapX = cols > 1 ? Math.max(0, Math.min(15, config.gapXMm)) : 0;
  const profile =
    THERMAL_PRINTER_PROFILES.find((p) => p.id === config.printerProfile) ||
    THERMAL_PRINTER_PROFILES[0];

  const pxPerMm = profile.dpi === 300 ? 300 / MM_PER_INCH : 203 / MM_PER_INCH;
  const cellCanvas = document.createElement("canvas");
  cellCanvas.width = Math.max(200, Math.round(labelW * pxPerMm));
  cellCanvas.height = Math.max(120, Math.round(labelH * pxPerMm));

  const cellCtx = cellCanvas.getContext("2d");
  if (cellCtx) {
    drawSingleThermalCell(
      cellCtx,
      0,
      0,
      cellCanvas.width,
      cellCanvas.height,
      config,
      barcodeSource,
      codeValue,
      foregroundColor,
      backgroundColor
    );
  }
  const labelDataUrl = cellCanvas.toDataURL("image/png");

  const orientation = rowW > rowH ? "landscape" : "portrait";
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: [rowW, rowH],
    compress: true,
  });

  const totalCopies = Math.max(1, Math.min(200, Math.floor(config.copies)));
  let remaining = totalCopies;

  for (let row = 0; row < totalRows; row++) {
    if (row > 0) {
      pdf.addPage([rowW, rowH], orientation);
    }

    const itemsInRow = Math.min(cols, remaining);
    for (let c = 0; c < itemsInRow; c++) {
      const xMm = c * (labelW + gapX);
      pdf.addImage(labelDataUrl, "PNG", xMm, 0, labelW, labelH, undefined, "FAST");
    }
    remaining -= itemsInRow;
  }

  const cleanCode = (codeValue || "label").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  const filename = `thermal-roll-${Math.round(labelW)}x${Math.round(labelH)}mm-${cols}up-${cleanCode}.pdf`;
  pdf.save(filename);
  return { pages: totalRows, filename };
}

export function downloadThermalSinglePng(
  config: ThermalRollConfig,
  barcodeSource: HTMLCanvasElement | null,
  codeValue: string,
  foregroundColor: string,
  backgroundColor: string
): string {
  const { labelW, labelH } = getEffectiveLabelSize(config);
  const pxPerMm = 300 / MM_PER_INCH;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(300, Math.round(labelW * pxPerMm));
  canvas.height = Math.max(180, Math.round(labelH * pxPerMm));

  const ctx = canvas.getContext("2d");
  if (ctx) {
    drawSingleThermalCell(
      ctx,
      0,
      0,
      canvas.width,
      canvas.height,
      config,
      barcodeSource,
      codeValue,
      foregroundColor,
      backgroundColor
    );
  }

  const cleanCode = (codeValue || "label").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  const filename = `thermal-label-${Math.round(labelW)}x${Math.round(labelH)}mm-300dpi-${cleanCode}.png`;
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
  return filename;
}

export function buildThermalRollCommandSnippet(
  config: ThermalRollConfig,
  codeValue: string,
  isQrCode: boolean
): { language: "ZPL II" | "TSPL"; code: string } {
  const { labelW, labelH, rowW } = getEffectiveLabelSize(config);
  const profile =
    THERMAL_PRINTER_PROFILES.find((p) => p.id === config.printerProfile) ||
    THERMAL_PRINTER_PROFILES[0];
  const cols = Math.max(1, Math.min(4, Math.floor(config.columnsAcross)));
  const gapX = cols > 1 ? Math.max(0, Math.min(15, config.gapXMm)) : 0;
  const copies = Math.max(1, Math.min(200, Math.floor(config.copies)));
  const safeVal = (codeValue || "1234567890").replace(/[\^~"\\]/g, "");
  const safeTitle = config.productTitle.trim().replace(/[\^~"\\]/g, "").slice(0, 32);
  const safePrice = config.priceText.trim().replace(/[\^~"\\]/g, "").slice(0, 24);

  if (profile.language === "ZPL II") {
    const dpmm = profile.dpi === 300 ? 11.81 : 8;
    const pw = Math.round(rowW * dpmm);
    const ll = Math.round(labelH * dpmm);
    const cellDots = Math.round(labelW * dpmm);
    const gapDots = Math.round(gapX * dpmm);
    const rows = Math.ceil(copies / cols);

    const blocks: string[] = [];
    for (let c = 0; c < cols; c++) {
      const ox = c * (cellDots + gapDots) + 16;
      let y = 16;
      if (config.showTitle && safeTitle) {
        blocks.push(`^FO${ox},${y}^A0N,24,24^FD${safeTitle}^FS`);
        y += 30;
      }
      if (isQrCode) {
        blocks.push(`^FO${ox},${y}^BQN,2,4^FDQA,${safeVal}^FS`);
      } else {
        const barH = Math.max(40, ll - y - (config.showPrice && safePrice ? 58 : 34));
        blocks.push(`^FO${ox},${y}^BY2,2,${barH}^BCN,${barH},Y,N,N^FD${safeVal}^FS`);
      }
      if (config.showPrice && safePrice) {
        blocks.push(`^FO${ox},${Math.max(y + 44, ll - 30)}^A0N,24,24^FD${safePrice}^FS`);
      }
    }

    return {
      language: "ZPL II",
      code: [
        "^XA",
        `^PW${pw}`,
        `^LL${ll}`,
        "^LH0,0",
        ...blocks,
        `^PQ${rows},0,1,Y`,
        "^XZ",
      ].join("\n"),
    };
  }

  // TSPL for TSC / Xprinter / Rongta
  const lines: string[] = [
    `SIZE ${rowW.toFixed(1)} mm, ${labelH.toFixed(1)} mm`,
    `GAP ${config.gapYMm.toFixed(1)} mm, 0 mm`,
    "DIRECTION 1",
    "CLS",
  ];
  const dpmm = 8;
  const rows = Math.ceil(copies / cols);
  for (let c = 0; c < cols; c++) {
    const ox = Math.round(c * (labelW + gapX) * dpmm) + 16;
    let y = 16;
    if (config.showTitle && safeTitle) {
      lines.push(`TEXT ${ox},${y},"2",0,1,1,"${safeTitle}"`);
      y += 28;
    }
    if (isQrCode) {
      lines.push(`QRCODE ${ox},${y},M,4,A,0,"${safeVal}"`);
    } else {
      const barH = Math.max(40, Math.round(labelH * dpmm) - y - (config.showPrice && safePrice ? 54 : 32));
      lines.push(`BARCODE ${ox},${y},"128",${barH},1,0,2,2,"${safeVal}"`);
    }
    if (config.showPrice && safePrice) {
      lines.push(`TEXT ${ox},${Math.max(y + 44, Math.round(labelH * dpmm) - 28)},"2",0,1,1,"${safePrice}"`);
    }
  }
  lines.push(`PRINT 1,${rows}`);

  return {
    language: "TSPL",
    code: lines.join("\n"),
  };
}
