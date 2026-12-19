import { getJsPDF } from "./dynamicEngines";

export type RetailStickerTemplateId =
  | "classic_mrp"
  | "pharmacy_expiry"
  | "compact_kirana";

export type RetailStickerCurrency = "INR" | "USD" | "EUR" | "GBP";

export interface RetailStickerConfig {
  enabled: boolean;
  templateId: RetailStickerTemplateId;
  storeName: string;
  productTitle: string;
  mrp: string;
  currency: RetailStickerCurrency;
  includeTaxText: boolean;
  batchLot: string;
  mfgDate: string;
  expiryDate: string;
  skuNote: string;
  showBorder: boolean;
  showCutGuides: boolean;
}

export interface RetailStickerTemplateMeta {
  id: RetailStickerTemplateId;
  label: string;
  subtitle: string;
  recommendedSizeMm: string;
}

export const RETAIL_STICKER_TEMPLATES: RetailStickerTemplateMeta[] = [
  {
    id: "classic_mrp",
    label: "Classic MRP Tag",
    subtitle: "Store header, product title, barcode, bold MRP & expiry footer",
    recommendedSizeMm: "64 × 34 mm (24-up)",
  },
  {
    id: "pharmacy_expiry",
    label: "Pharmacy Expiry Label",
    subtitle: "High-visibility Batch/Lot, MFG & EXP band for medical & FMCG",
    recommendedSizeMm: "67 × 30 mm (24-up)",
  },
  {
    id: "compact_kirana",
    label: "Compact Kirana Sticker",
    subtitle: "Tight space-saving retail sticker ideal for 30-up / 40-up sheets",
    recommendedSizeMm: "50 × 25 mm (30/40-up)",
  },
];

export const RETAIL_CURRENCY_OPTIONS: Array<{
  code: RetailStickerCurrency;
  symbol: string;
  ascii: string;
  label: string;
}> = [
  { code: "INR", symbol: "₹", ascii: "Rs.", label: "₹ INR" },
  { code: "USD", symbol: "$", ascii: "$", label: "$ USD" },
  { code: "EUR", symbol: "€", ascii: "EUR ", label: "€ EUR" },
  { code: "GBP", symbol: "£", ascii: "GBP ", label: "£ GBP" },
];

export const DEFAULT_RETAIL_STICKER_CONFIG: RetailStickerConfig = {
  enabled: false,
  templateId: "classic_mrp",
  storeName: "",
  productTitle: "",
  mrp: "",
  currency: "INR",
  includeTaxText: true,
  batchLot: "",
  mfgDate: "",
  expiryDate: "",
  skuNote: "",
  showBorder: true,
  showCutGuides: false,
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeRetailStickerConfig(raw: unknown): RetailStickerConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_RETAIL_STICKER_CONFIG };
  }
  const src = raw as Partial<Record<keyof RetailStickerConfig, unknown>>;
  const validTemplate = RETAIL_STICKER_TEMPLATES.some((t) => t.id === src.templateId)
    ? (src.templateId as RetailStickerTemplateId)
    : DEFAULT_RETAIL_STICKER_CONFIG.templateId;
  const validCurrency = RETAIL_CURRENCY_OPTIONS.some((c) => c.code === src.currency)
    ? (src.currency as RetailStickerCurrency)
    : DEFAULT_RETAIL_STICKER_CONFIG.currency;

  return {
    enabled: Boolean(src.enabled),
    templateId: validTemplate,
    storeName: sanitizeText(src.storeName, 40),
    productTitle: sanitizeText(src.productTitle, 64),
    mrp: sanitizeText(src.mrp, 16),
    currency: validCurrency,
    includeTaxText: typeof src.includeTaxText === "boolean" ? src.includeTaxText : true,
    batchLot: sanitizeText(src.batchLot, 24),
    mfgDate: sanitizeText(src.mfgDate, 16),
    expiryDate: sanitizeText(src.expiryDate, 16),
    skuNote: sanitizeText(src.skuNote, 28),
    showBorder: typeof src.showBorder === "boolean" ? src.showBorder : true,
    showCutGuides: typeof src.showCutGuides === "boolean" ? src.showCutGuides : false,
  };
}

export function hasRetailStickerData(config?: RetailStickerConfig | null): boolean {
  if (!config) return false;
  return Boolean(
    config.storeName.trim() ||
      config.productTitle.trim() ||
      config.mrp.trim() ||
      config.batchLot.trim() ||
      config.mfgDate.trim() ||
      config.expiryDate.trim() ||
      config.skuNote.trim()
  );
}

export function formatRetailMrp(
  mrp: string,
  currency: RetailStickerCurrency,
  mode: "unicode" | "ascii" = "unicode"
): string {
  const clean = mrp.trim();
  if (!clean) return "";
  const meta =
    RETAIL_CURRENCY_OPTIONS.find((c) => c.code === currency) || RETAIL_CURRENCY_OPTIONS[0];
  const prefix = mode === "ascii" ? meta.ascii : meta.symbol;
  // Format clean numeric values with 2 decimal places only if user omitted decimals
  const stripped = clean.replace(/^[₹$€£]|^Rs\.?\s*/i, "").trim();
  const displayAmount = /^\d+$/.test(stripped) ? `${stripped}.00` : stripped;
  return `MRP: ${prefix}${displayAmount}`;
}

export function encodeRetailStickerQueryParams(
  config: RetailStickerConfig
): Record<string, string> {
  if (!config.enabled && !hasRetailStickerData(config)) return {};
  const out: Record<string, string> = {};
  if (config.enabled) out.stk = "1";
  if (config.templateId !== DEFAULT_RETAIL_STICKER_CONFIG.templateId) {
    out.tpl = config.templateId;
  }
  if (config.storeName.trim()) out.st = config.storeName.trim().slice(0, 40);
  if (config.productTitle.trim()) out.pt = config.productTitle.trim().slice(0, 64);
  if (config.mrp.trim()) out.mrp = config.mrp.trim().slice(0, 16);
  if (config.currency !== DEFAULT_RETAIL_STICKER_CONFIG.currency) {
    out.cur = config.currency;
  }
  if (!config.includeTaxText) out.tax = "0";
  if (config.batchLot.trim()) out.lot = config.batchLot.trim().slice(0, 24);
  if (config.mfgDate.trim()) out.mfg = config.mfgDate.trim().slice(0, 16);
  if (config.expiryDate.trim()) out.exp = config.expiryDate.trim().slice(0, 16);
  if (config.skuNote.trim()) out.wt = config.skuNote.trim().slice(0, 28);
  return out;
}

export function decodeRetailStickerQueryParams(
  params: URLSearchParams
): Partial<RetailStickerConfig> | null {
  const keys = ["stk", "tpl", "st", "pt", "mrp", "cur", "tax", "lot", "mfg", "exp", "wt"];
  const hasAny = keys.some((k) => params.has(k));
  if (!hasAny) return null;

  const rawTemplate = (params.get("tpl") || "").trim();
  const rawCurrency = (params.get("cur") || "").trim().toUpperCase();

  return sanitizeRetailStickerConfig({
    enabled: params.get("stk") === "1" || params.has("mrp") || params.has("pt") || params.has("exp"),
    templateId: rawTemplate || DEFAULT_RETAIL_STICKER_CONFIG.templateId,
    storeName: params.get("st") || "",
    productTitle: params.get("pt") || "",
    mrp: params.get("mrp") || "",
    currency: rawCurrency || DEFAULT_RETAIL_STICKER_CONFIG.currency,
    includeTaxText: params.get("tax") !== "0",
    batchLot: params.get("lot") || "",
    mfgDate: params.get("mfg") || "",
    expiryDate: params.get("exp") || "",
    skuNote: params.get("wt") || "",
    showBorder: true,
    showCutGuides: false,
  });
}

function drawRoundedRectPath(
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
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fitTextSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export interface DrawRetailStickerOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  config: RetailStickerConfig;
  barcodeSource: HTMLCanvasElement | HTMLImageElement | null;
  codeValue: string;
  showCodeValue: boolean;
  foregroundColor?: string;
  backgroundColor?: string;
  overrideCutGuides?: boolean;
}

/**
 * Shared high-precision canvas renderer for Classic MRP Tag, Pharmacy Expiry Label,
 * and Compact Kirana Sticker. Supports crisp Unicode currency glyphs (₹, $, €, £).
 */
export function drawRetailStickerOnCanvas(
  ctx: CanvasRenderingContext2D,
  options: DrawRetailStickerOptions
): void {
  const {
    x,
    y,
    width,
    height,
    config,
    barcodeSource,
    codeValue,
    showCodeValue,
    foregroundColor = "#0f172a",
    backgroundColor = "#ffffff",
    overrideCutGuides,
  } = options;

  const fg = foregroundColor || "#0f172a";
  const bg = backgroundColor || "#ffffff";
  const showCut = typeof overrideCutGuides === "boolean" ? overrideCutGuides : config.showCutGuides;

  ctx.save();

  // Fill background
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, width, height);

  const cornerRadius = Math.max(2, Math.min(10, Math.round(Math.min(width, height) * 0.04)));

  // Optional outer dashed cut guide
  if (showCut) {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = Math.max(1, width * 0.0025);
    ctx.setLineDash([Math.max(4, width * 0.012), Math.max(3, width * 0.01)]);
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
    ctx.setLineDash([]);
  }

  const inset = showCut ? Math.max(3, Math.round(width * 0.015)) : 1;
  const boxX = x + inset;
  const boxY = y + inset;
  const boxW = Math.max(10, width - inset * 2);
  const boxH = Math.max(10, height - inset * 2);

  // Optional crisp sticker border
  if (config.showBorder) {
    ctx.strokeStyle = fg;
    ctx.lineWidth = Math.max(1.2, Math.min(3, Math.min(boxW, boxH) * 0.008));
    drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, cornerRadius);
    ctx.stroke();
  }

  const padX = Math.max(6, Math.round(boxW * 0.045));
  const padY = Math.max(5, Math.round(boxH * 0.045));
  const innerX = boxX + padX;
  const innerW = Math.max(10, boxW - padX * 2);
  let cursorY = boxY + padY;

  const store = config.storeName.trim();
  const title = config.productTitle.trim();
  const mrpText = formatRetailMrp(config.mrp, config.currency, "unicode");
  const taxText = config.includeTaxText && mrpText ? "(Incl. of all taxes)" : "";
  const lotText = config.batchLot.trim() ? `Batch: ${config.batchLot.trim()}` : "";
  const mfgText = config.mfgDate.trim() ? `MFG: ${config.mfgDate.trim()}` : "";
  const expText = config.expiryDate.trim() ? `EXP: ${config.expiryDate.trim()}` : "";
  const weightText = config.skuNote.trim();

  const fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  const monoFamily = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  const drawBarcodeFitted = (
    topY: number,
    bottomY: number
  ) => {
    const zoneH = Math.max(12, bottomY - topY);
    const codeReserve = showCodeValue ? Math.max(10, Math.round(boxH * 0.075)) : 0;
    const availH = Math.max(10, zoneH - codeReserve);

    const hasSource =
      barcodeSource &&
      ((barcodeSource instanceof HTMLImageElement &&
        barcodeSource.complete &&
        barcodeSource.naturalWidth > 0) ||
        (barcodeSource instanceof HTMLCanvasElement &&
          barcodeSource.width > 0 &&
          barcodeSource.height > 0));

    if (hasSource && barcodeSource) {
      const natW =
        barcodeSource instanceof HTMLImageElement
          ? barcodeSource.naturalWidth
          : barcodeSource.width;
      const natH =
        barcodeSource instanceof HTMLImageElement
          ? barcodeSource.naturalHeight
          : barcodeSource.height;
      const ratio = natW / Math.max(1, natH);
      let drawW = innerW;
      let drawH = drawW / ratio;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * ratio;
      }
      const drawX = innerX + (innerW - drawW) / 2;
      const drawY = topY + (availH - drawH) / 2;
      ctx.drawImage(barcodeSource, drawX, drawY, drawW, drawH);

      if (showCodeValue) {
        ctx.fillStyle = fg;
        ctx.font = `700 ${Math.max(8, Math.min(18, Math.round(boxH * 0.056)))}px ${monoFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(
          fitTextSingleLine(ctx, codeValue || "SKU-0001", innerW),
          boxX + boxW / 2,
          bottomY - 1
        );
      }
    } else {
      ctx.fillStyle = "#94a3b8";
      ctx.font = `700 ${Math.max(8, Math.round(boxH * 0.06))}px ${monoFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(codeValue || "BARCODE", boxX + boxW / 2, topY + zoneH / 2);
    }
  };

  if (config.templateId === "pharmacy_expiry") {
    // Top high-visibility header bar
    const headerBarH = Math.max(14, Math.round(boxH * 0.145));
    ctx.fillStyle = fg;
    ctx.fillRect(boxX, boxY, boxW, headerBarH);
    ctx.fillStyle = bg;
    ctx.font = `800 ${Math.max(8, Math.min(20, Math.round(headerBarH * 0.56)))}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const topLabel = store || title || "PHARMACY / FMCG LABEL";
    ctx.fillText(fitTextSingleLine(ctx, topLabel.toUpperCase(), innerW), boxX + boxW / 2, boxY + headerBarH / 2);
    cursorY = boxY + headerBarH + Math.max(3, Math.round(boxH * 0.03));

    if (store && title) {
      const titleFont = Math.max(8, Math.min(20, Math.round(boxH * 0.072)));
      ctx.fillStyle = fg;
      ctx.font = `700 ${titleFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(fitTextSingleLine(ctx, title, innerW), boxX + boxW / 2, cursorY);
      cursorY += titleFont + Math.max(2, Math.round(boxH * 0.02));
    }

    // Reserve footer band for Batch/MFG/EXP + MRP
    const hasMetaBand = Boolean(lotText || mfgText || expText || weightText);
    const metaBandH = hasMetaBand ? Math.max(16, Math.round(boxH * 0.18)) : 0;
    const mrpBandH = mrpText ? Math.max(14, Math.round(boxH * 0.135)) : 0;
    const bottomReserved = padY + metaBandH + mrpBandH + (hasMetaBand && mrpText ? 2 : 0);
    const barcodeBottom = Math.max(cursorY + 14, boxY + boxH - bottomReserved);

    drawBarcodeFitted(cursorY, barcodeBottom);

    let footY = barcodeBottom + 2;
    if (hasMetaBand) {
      const bandTop = footY;
      ctx.fillStyle = "rgba(15, 23, 42, 0.07)";
      ctx.fillRect(innerX, bandTop, innerW, metaBandH);
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(0.8, boxW * 0.002);
      ctx.strokeRect(innerX, bandTop, innerW, metaBandH);

      const metaFont = Math.max(7.5, Math.min(16, Math.round(metaBandH * 0.36)));
      ctx.fillStyle = fg;
      ctx.textBaseline = "middle";

      const leftParts = [lotText, weightText].filter(Boolean).join(" • ");
      const rightParts = [mfgText, expText].filter(Boolean).join("  ");

      if (leftParts && rightParts) {
        ctx.font = `700 ${metaFont}px ${fontFamily}`;
        ctx.textAlign = "left";
        ctx.fillText(
          fitTextSingleLine(ctx, leftParts, innerW * 0.48),
          innerX + Math.max(4, innerW * 0.02),
          bandTop + metaBandH * 0.5
        );
        ctx.font = `800 ${metaFont}px ${fontFamily}`;
        ctx.textAlign = "right";
        ctx.fillText(
          fitTextSingleLine(ctx, rightParts, innerW * 0.48),
          innerX + innerW - Math.max(4, innerW * 0.02),
          bandTop + metaBandH * 0.5
        );
      } else {
        ctx.font = `800 ${metaFont}px ${fontFamily}`;
        ctx.textAlign = "center";
        ctx.fillText(
          fitTextSingleLine(ctx, leftParts || rightParts, innerW - 6),
          boxX + boxW / 2,
          bandTop + metaBandH * 0.5
        );
      }
      footY += metaBandH + 2;
    }

    if (mrpText) {
      const mrpFont = Math.max(9, Math.min(22, Math.round(mrpBandH * 0.62)));
      ctx.fillStyle = fg;
      ctx.font = `800 ${mrpFont}px ${fontFamily}`;
      ctx.textAlign = taxText ? "left" : "center";
      ctx.textBaseline = "middle";
      const mrpCenterY = footY + mrpBandH * 0.5;
      if (taxText) {
        ctx.fillText(fitTextSingleLine(ctx, mrpText, innerW * 0.58), innerX, mrpCenterY);
        ctx.font = `600 ${Math.max(7, Math.min(13, Math.round(mrpFont * 0.58)))}px ${fontFamily}`;
        ctx.textAlign = "right";
        ctx.fillText(taxText, innerX + innerW, mrpCenterY);
      } else {
        ctx.fillText(fitTextSingleLine(ctx, mrpText, innerW), boxX + boxW / 2, mrpCenterY);
      }
    }
  } else if (config.templateId === "compact_kirana") {
    // Tight retail sticker ideal for 30-up / 40-up sheets & small thermal rolls
    if (title || store) {
      const headerFont = Math.max(8, Math.min(18, Math.round(boxH * 0.088)));
      ctx.fillStyle = fg;
      ctx.font = `800 ${headerFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const headerLine = [store, title].filter(Boolean).join(" — ");
      ctx.fillText(fitTextSingleLine(ctx, headerLine, innerW), boxX + boxW / 2, cursorY);
      cursorY += headerFont + Math.max(2, Math.round(boxH * 0.02));
    }

    const bottomLineParts = [
      mrpText,
      weightText,
      expText || (lotText ? lotText : ""),
    ].filter(Boolean);
    const hasBottomLine = bottomLineParts.length > 0;
    const bottomH = hasBottomLine ? Math.max(12, Math.round(boxH * 0.145)) : 0;
    const barcodeBottom = Math.max(cursorY + 12, boxY + boxH - padY - bottomH);

    drawBarcodeFitted(cursorY, barcodeBottom);

    if (hasBottomLine) {
      const footerFont = Math.max(8, Math.min(17, Math.round(boxH * 0.08)));
      ctx.fillStyle = fg;
      ctx.font = `800 ${footerFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        fitTextSingleLine(ctx, bottomLineParts.join(" | "), innerW),
        boxX + boxW / 2,
        boxY + boxH - padY
      );
    }
  } else {
    // Classic MRP Tag (Default balanced retail sticker)
    if (store) {
      const storeFont = Math.max(7.5, Math.min(16, Math.round(boxH * 0.068)));
      ctx.fillStyle = fg;
      ctx.font = `800 ${storeFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(
        fitTextSingleLine(ctx, store.toUpperCase(), innerW),
        boxX + boxW / 2,
        cursorY
      );
      cursorY += storeFont + Math.max(2, Math.round(boxH * 0.015));
    }

    if (title) {
      const titleFont = Math.max(8.5, Math.min(22, Math.round(boxH * 0.086)));
      ctx.fillStyle = fg;
      ctx.font = `700 ${titleFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(fitTextSingleLine(ctx, title, innerW), boxX + boxW / 2, cursorY);
      cursorY += titleFont + Math.max(2, Math.round(boxH * 0.02));
    }

    if (store || title) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = Math.max(0.8, boxW * 0.002);
      ctx.beginPath();
      ctx.moveTo(innerX, cursorY);
      ctx.lineTo(innerX + innerW, cursorY);
      ctx.stroke();
      cursorY += Math.max(3, Math.round(boxH * 0.02));
    }

    const hasMrpRow = Boolean(mrpText);
    const metaRowParts = [weightText, lotText, mfgText, expText].filter(Boolean);
    const hasMetaRow = metaRowParts.length > 0;
    const mrpRowH = hasMrpRow ? Math.max(14, Math.round(boxH * 0.135)) : 0;
    const metaRowH = hasMetaRow ? Math.max(10, Math.round(boxH * 0.095)) : 0;
    const footerReserve = mrpRowH + metaRowH + (hasMrpRow || hasMetaRow ? 4 : 0);

    const barcodeBottom = Math.max(cursorY + 14, boxY + boxH - padY - footerReserve);
    drawBarcodeFitted(cursorY, barcodeBottom);

    let footY = barcodeBottom + 2;
    if (hasMrpRow || hasMetaRow) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = Math.max(0.8, boxW * 0.002);
      ctx.beginPath();
      ctx.moveTo(innerX, footY);
      ctx.lineTo(innerX + innerW, footY);
      ctx.stroke();
      footY += 2;
    }

    if (hasMrpRow) {
      const mrpFont = Math.max(9, Math.min(24, Math.round(boxH * 0.096)));
      ctx.fillStyle = fg;
      ctx.font = `900 ${mrpFont}px ${fontFamily}`;
      ctx.textBaseline = "middle";
      const rowMid = footY + mrpRowH * 0.5;
      if (taxText) {
        ctx.textAlign = "left";
        ctx.fillText(fitTextSingleLine(ctx, mrpText, innerW * 0.6), innerX, rowMid);
        ctx.font = `600 ${Math.max(7, Math.min(13, Math.round(mrpFont * 0.56)))}px ${fontFamily}`;
        ctx.textAlign = "right";
        ctx.fillText(taxText, innerX + innerW, rowMid);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(fitTextSingleLine(ctx, mrpText, innerW), boxX + boxW / 2, rowMid);
      }
      footY += mrpRowH;
    }

    if (hasMetaRow) {
      const metaFont = Math.max(7.5, Math.min(14, Math.round(boxH * 0.056)));
      ctx.fillStyle = fg;
      ctx.font = `600 ${metaFont}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        fitTextSingleLine(ctx, metaRowParts.join("  •  "), innerW),
        boxX + boxW / 2,
        footY + metaRowH * 0.5
      );
    }
  }

  ctx.restore();
}

/**
 * Generates an infinite-resolution True Vector SVG retail sticker wrapping the raw barcode SVG.
 */
export function buildRetailStickerSvg(params: {
  barcodeSvgMarkup: string;
  config: RetailStickerConfig;
  codeValue: string;
  showCodeValue: boolean;
  foregroundColor?: string;
  backgroundColor?: string;
}): string {
  const {
    barcodeSvgMarkup,
    config,
    codeValue,
    showCodeValue,
    foregroundColor = "#0f172a",
    backgroundColor = "#ffffff",
  } = params;

  const width = 640;
  const height =
    config.templateId === "compact_kirana"
      ? 320
      : config.templateId === "pharmacy_expiry"
      ? 360
      : 380;

  const fg = escapeXml(foregroundColor || "#0f172a");
  const bg = escapeXml(backgroundColor || "#ffffff");
  const store = config.storeName.trim();
  const title = config.productTitle.trim();
  const mrpText = formatRetailMrp(config.mrp, config.currency, "unicode");
  const taxText = config.includeTaxText && mrpText ? "(Incl. of all taxes)" : "";
  const lotText = config.batchLot.trim() ? `Batch: ${config.batchLot.trim()}` : "";
  const mfgText = config.mfgDate.trim() ? `MFG: ${config.mfgDate.trim()}` : "";
  const expText = config.expiryDate.trim() ? `EXP: ${config.expiryDate.trim()}` : "";
  const weightText = config.skuNote.trim();

  // Extract inner SVG body and viewBox for clean vector nesting
  const vbMatch = barcodeSvgMarkup.match(/viewBox=["']([^"']+)["']/i);
  const wMatch = barcodeSvgMarkup.match(/width=["']([0-9.]+)(?:px)?["']/i);
  const hMatch = barcodeSvgMarkup.match(/height=["']([0-9.]+)(?:px)?["']/i);
  const rawViewBox = vbMatch
    ? vbMatch[1]
    : `0 0 ${wMatch ? wMatch[1] : "300"} ${hMatch ? hMatch[1] : "120"}`;
  const innerBarcodeSvg = barcodeSvgMarkup
    .replace(/^[\s\S]*?<svg[^>]*>/i, "")
    .replace(/<\/svg>[\s\S]*$/i, "");

  const cutDash = config.showCutGuides
    ? `<rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="10,7"/>`
    : "";
  const inset = config.showCutGuides ? 12 : 4;
  const boxW = width - inset * 2;
  const boxH = height - inset * 2;
  const borderRect = config.showBorder
    ? `<rect x="${inset}" y="${inset}" width="${boxW}" height="${boxH}" rx="12" ry="12" fill="none" stroke="${fg}" stroke-width="2.5"/>`
    : "";

  let headerNodes = "";
  let footerNodes = "";
  let barcodeY = inset + 20;
  let barcodeH = 165;

  if (config.templateId === "pharmacy_expiry") {
    const topLabel = (store || title || "PHARMACY / FMCG LABEL").toUpperCase();
    headerNodes = `
      <rect x="${inset}" y="${inset}" width="${boxW}" height="46" rx="10" ry="10" fill="${fg}"/>
      <text x="${width / 2}" y="${inset + 30}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="800" fill="${bg}">${escapeXml(topLabel)}</text>
      ${
        store && title
          ? `<text x="${width / 2}" y="${inset + 70}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="${fg}">${escapeXml(title)}</text>`
          : ""
      }
    `;
    barcodeY = store && title ? inset + 82 : inset + 58;
    barcodeH = store && title ? 122 : 146;

    const metaLeft = [lotText, weightText].filter(Boolean).join(" • ");
    const metaRight = [mfgText, expText].filter(Boolean).join("  ");
    const metaBandY = height - inset - 86;
    if (metaLeft || metaRight) {
      footerNodes += `
        <rect x="${inset + 24}" y="${metaBandY}" width="${boxW - 48}" height="40" fill="#f1f5f9" stroke="${fg}" stroke-width="1.5"/>
        <text x="${inset + 36}" y="${metaBandY + 26}" text-anchor="start" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" fill="${fg}">${escapeXml(metaLeft || metaRight)}</text>
        ${
          metaLeft && metaRight
            ? `<text x="${width - inset - 36}" y="${metaBandY + 26}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="800" fill="${fg}">${escapeXml(metaRight)}</text>`
            : ""
        }
      `;
    }
    if (mrpText) {
      footerNodes += taxText
        ? `<text x="${inset + 28}" y="${height - inset - 16}" text-anchor="start" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="900" fill="${fg}">${escapeXml(mrpText)}</text>
           <text x="${width - inset - 28}" y="${height - inset - 18}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="600" fill="${fg}">${escapeXml(taxText)}</text>`
        : `<text x="${width / 2}" y="${height - inset - 16}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="900" fill="${fg}">${escapeXml(mrpText)}</text>`;
    }
  } else if (config.templateId === "compact_kirana") {
    const line = [store, title].filter(Boolean).join(" — ");
    if (line) {
      headerNodes = `<text x="${width / 2}" y="${inset + 34}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" fill="${fg}">${escapeXml(line)}</text>`;
      barcodeY = inset + 46;
      barcodeH = 178;
    } else {
      barcodeY = inset + 22;
      barcodeH = 200;
    }
    const bottomParts = [mrpText, weightText, expText || lotText].filter(Boolean).join("  |  ");
    if (bottomParts) {
      footerNodes = `<text x="${width / 2}" y="${height - inset - 18}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" fill="${fg}">${escapeXml(bottomParts)}</text>`;
    }
  } else {
    let currY = inset + 26;
    if (store) {
      headerNodes += `<text x="${width / 2}" y="${currY}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="800" fill="${fg}">${escapeXml(store.toUpperCase())}</text>`;
      currY += 26;
    }
    if (title) {
      headerNodes += `<text x="${width / 2}" y="${currY}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${fg}">${escapeXml(title)}</text>`;
      currY += 16;
    }
    if (store || title) {
      headerNodes += `<line x1="${inset + 24}" y1="${currY}" x2="${width - inset - 24}" y2="${currY}" stroke="#cbd5e1" stroke-width="1.5"/>`;
      currY += 14;
    }
    barcodeY = currY;
    const footerHeight = (mrpText ? 44 : 0) + (lotText || mfgText || expText || weightText ? 26 : 0);
    barcodeH = Math.max(96, height - inset - 24 - footerHeight - barcodeY);

    const sepY = barcodeY + barcodeH + (showCodeValue ? 24 : 8);
    if (mrpText || lotText || mfgText || expText || weightText) {
      footerNodes += `<line x1="${inset + 24}" y1="${sepY}" x2="${width - inset - 24}" y2="${sepY}" stroke="#cbd5e1" stroke-width="1.5"/>`;
    }
    if (mrpText) {
      footerNodes += taxText
        ? `<text x="${inset + 28}" y="${sepY + 30}" text-anchor="start" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="900" fill="${fg}">${escapeXml(mrpText)}</text>
           <text x="${width - inset - 28}" y="${sepY + 28}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="600" fill="${fg}">${escapeXml(taxText)}</text>`
        : `<text x="${width / 2}" y="${sepY + 30}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="900" fill="${fg}">${escapeXml(mrpText)}</text>`;
    }
    const metaRow = [weightText, lotText, mfgText, expText].filter(Boolean).join("  •  ");
    if (metaRow) {
      footerNodes += `<text x="${width / 2}" y="${height - inset - 14}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="600" fill="${fg}">${escapeXml(metaRow)}</text>`;
    }
  }

  const codeNode = showCodeValue
    ? `<text x="${width / 2}" y="${barcodeY + barcodeH + 17}" text-anchor="middle" font-family="Courier New, monospace" font-size="15" font-weight="700" fill="${fg}">${escapeXml(codeValue || "SKU-0001")}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" fill="${bg}"/>
  ${cutDash}
  ${borderRect}
  ${headerNodes}
  <svg x="${inset + 28}" y="${barcodeY}" width="${boxW - 56}" height="${barcodeH}" viewBox="${escapeXml(rawViewBox)}" preserveAspectRatio="xMidYMid meet">
    ${innerBarcodeSvg}
  </svg>
  ${codeNode}
  ${footerNodes}
</svg>`;
}

/**
 * Exports a single high-resolution 300 DPI retail sticker PDF at standard label dimensions (mm).
 */
export async function exportSingleRetailStickerPdf(params: {
  canvas: HTMLCanvasElement;
  config: RetailStickerConfig;
  codeValue: string;
}): Promise<void> {
  const { canvas, config, codeValue } = params;
  const labelW = config.templateId === "compact_kirana" ? 50 : 64;
  const labelH = config.templateId === "compact_kirana" ? 25 : 38;
  const JsPDFClass = await getJsPDF();
  const pdf = new JsPDFClass({
    orientation: "landscape",
    unit: "mm",
    format: [labelW, labelH],
  });
  const dataUrl = canvas.toDataURL("image/png");
  pdf.addImage(dataUrl, "PNG", 0, 0, labelW, labelH, undefined, "FAST");
  const safeCode = (codeValue || "label").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 24);
  pdf.save(`Retail_Sticker_${config.templateId}_${safeCode}.pdf`);
}

function sanitizeThermalText(text: string): string {
  return text.replace(/[\^~"]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Generates ready-to-print Zebra ZPL II thermal command for a 50×30 mm (203 DPI) retail MRP sticker.
 */
export function buildRetailStickerThermalZpl(params: {
  codeValue: string;
  currentType: string;
  config: RetailStickerConfig;
}): string {
  const { codeValue, currentType, config } = params;
  const data = sanitizeThermalText(codeValue || "8901234567890");
  const store = sanitizeThermalText(config.storeName.toUpperCase());
  const title = sanitizeThermalText(config.productTitle);
  const mrpAscii = sanitizeThermalText(
    formatRetailMrp(config.mrp, config.currency, "ascii") +
      (config.includeTaxText && config.mrp.trim() ? " (Incl. tax)" : "")
  );
  const metaLine = sanitizeThermalText(
    [
      config.skuNote.trim(),
      config.batchLot.trim() ? `Batch:${config.batchLot.trim()}` : "",
      config.mfgDate.trim() ? `MFG:${config.mfgDate.trim()}` : "",
      config.expiryDate.trim() ? `EXP:${config.expiryDate.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ")
  );

  const lines = [
    "^XA",
    "^PW400",
    "^LL240",
    "^CI28",
    config.showBorder ? "^FO8,8^GB384,224,2^FS" : "",
    store ? `^FO18,16^A0N,18,18^FB364,1,0,C^FD${store}^FS` : "",
    title ? `^FO18,38^A0N,20,20^FB364,1,0,C^FD${title}^FS` : "",
    currentType === "QR"
      ? `^FO145,62^BQN,2,3^FDLA,${data}^FS`
      : `^FO38,66^BY2,2,72^BCN,72,Y,N,N^FD${data}^FS`,
    mrpAscii ? `^FO18,168^A0N,22,22^FB364,1,0,C^FD${mrpAscii}^FS` : "",
    metaLine ? `^FO18,196^A0N,16,16^FB364,1,0,C^FD${metaLine}^FS` : "",
    "^XZ",
  ];
  return lines.filter(Boolean).join("\n");
}

/**
 * Generates ready-to-print TSC TSPL thermal command for a 50×30 mm retail MRP sticker.
 */
export function buildRetailStickerThermalTspl(params: {
  codeValue: string;
  currentType: string;
  config: RetailStickerConfig;
}): string {
  const { codeValue, currentType, config } = params;
  const data = sanitizeThermalText(codeValue || "8901234567890");
  const store = sanitizeThermalText(config.storeName.toUpperCase());
  const title = sanitizeThermalText(config.productTitle);
  const mrpAscii = sanitizeThermalText(
    formatRetailMrp(config.mrp, config.currency, "ascii") +
      (config.includeTaxText && config.mrp.trim() ? " (Incl. tax)" : "")
  );
  const metaLine = sanitizeThermalText(
    [
      config.skuNote.trim(),
      config.batchLot.trim() ? `Batch:${config.batchLot.trim()}` : "",
      config.mfgDate.trim() ? `MFG:${config.mfgDate.trim()}` : "",
      config.expiryDate.trim() ? `EXP:${config.expiryDate.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ")
  );

  const lines = [
    "SIZE 50 mm, 30 mm",
    "GAP 2 mm, 0 mm",
    "DIRECTION 1",
    "CLS",
    config.showBorder ? "BOX 8,8,392,232,2" : "",
    store ? `TEXT 20,16,"2",0,1,1,"${store}"` : "",
    title ? `TEXT 20,38,"2",0,1,1,"${title}"` : "",
    currentType === "QR"
      ? `QRCODE 150,62,L,4,A,0,"${data}"`
      : `BARCODE 36,64,"128",68,1,0,2,2,"${data}"`,
    mrpAscii ? `TEXT 20,166,"3",0,1,1,"${mrpAscii}"` : "",
    metaLine ? `TEXT 20,198,"1",0,1,1,"${metaLine}"` : "",
    "PRINT 1,1",
  ];
  return lines.filter(Boolean).join("\n");
}
