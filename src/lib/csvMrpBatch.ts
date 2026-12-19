import {
  getJsPDF,
  renderJsBarcode,
  renderQRCode,
} from "./dynamicEngines";
import {
  BULK_A4_GRID_PRESETS,
  type BulkA4GridPresetId,
} from "./bulkExporters";
import {
  drawRetailStickerOnCanvas,
  type RetailStickerConfig,
  type RetailStickerCurrency,
  type RetailStickerTemplateId,
} from "./retailSticker";
import {
  drawSingleThermalCell,
  renderThermalRollPreviewCanvas,
  THERMAL_ROLL_PRESETS,
  type ThermalRollConfig,
  type ThermalRollPresetId,
} from "./thermalRollLabel";
import {
  drawSingleMiniTag,
  getMiniPresetMeta,
  type SpecialtyMiniConfig,
  type SpecialtyMiniTemplateId,
} from "./specialtyMiniLabels";
import { getCurrencyPrefixSymbol } from "./shopBrandKit";

export type CsvBarcodeFormatMode = "AUTO" | "CODE128" | "EAN13" | "UPCA" | "QR";
export type CsvBatchOutputMode = "a4_mrp" | "thermal_roll" | "mini_tags";
export type CsvMiniOutputFormat = "a4_sheet" | "thermal_roll";

export interface CsvColumnMapping {
  code: number;
  productTitle: number;
  mrp: number;
  skuNote: number;
  batchLot: number;
  mfgDate: number;
  expiryDate: number;
  copies: number;
}

export interface ParsedCsvTable {
  headers: string[];
  rows: string[][];
}

export interface UniqueMrpLabelRow {
  rowIndex: number;
  code: string;
  productTitle: string;
  mrp: string;
  skuNote: string;
  batchLot: string;
  mfgDate: string;
  expiryDate: string;
  copies: number;
}

export const SAMPLE_MRP_CSV = `barcode,product,mrp,net_wt,batch,mfg,exp,copies
8901058852417,Basmati Rice Premium,149.00,1 kg,B26A,01/2026,12/2026,2
8901491101837,Cold Pressed Mustard Oil,215.00,1 L,M042,02/2026,01/2027,2
8901725181222,Whole Wheat Atta,295.00,5 kg,W88K,02/2026,08/2026,1
SKU-MED-1042,Paracetamol 500mg Strip,32.50,10 Tabs,P901,01/2026,12/2027,3`;

export const SAMPLE_SPECIALTY_CSV = `barcode,product,mrp,net_wt,batch,mfg,exp,copies
GOLD-916-425,22K Gold Ring,28500,22K 916,Net 4.25g,01/2026,HUID A9K42P,2
SHIRT-L-NVY,Slim Oxford Shirt,1499,SIZE L (40),Navy Blue,02/2026,100% Cotton,2
RX-PARA-500,Paracetamol 500mg,32.50,1 Tab SOS,B-4092,01/2026,EXP 08/2028,3`;

export const MAX_CSV_SOURCE_ROWS = 300;
export const MAX_COPIES_PER_ROW = 25;
export const MAX_TOTAL_LABELS = 400;

/**
 * Lightweight RFC-4180 compliant CSV parser (zero external dependencies).
 * Handles UTF-8 BOM, quoted fields with commas/newlines, and escaped double quotes.
 */
export function parseCsvTable(rawText: string): ParsedCsvTable {
  const cleaned = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!cleaned.trim()) {
    return { headers: [], rows: [] };
  }

  const parsedRows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        parsedRows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) {
      parsedRows.push(row);
    }
  }

  if (parsedRows.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = parsedRows[0].map((h, idx) => h || `Column ${idx + 1}`);
  const colCount = headers.length;
  const rows = parsedRows
    .slice(1, MAX_CSV_SOURCE_ROWS + 1)
    .map((r) => Array.from({ length: colCount }, (_, idx) => r[idx] ?? ""));

  return { headers, rows };
}

function findHeaderIndex(headers: string[], patterns: RegExp[]): number {
  const normalized = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  for (const pat of patterns) {
    const idx = normalized.findIndex((h) => pat.test(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function detectCsvColumnMapping(headers: string[]): CsvColumnMapping {
  const code = findHeaderIndex(headers, [
    /^(barcode|ean13|ean8|ean|upc|upca|gtin|code|sku|itemcode|skucode)$/,
    /(barcode|ean|upc|gtin|sku|code)/,
  ]);
  const productTitle = findHeaderIndex(headers, [
    /^(product|productname|producttitle|title|item|itemname|name|description)$/,
    /(product|title|item|name|desc)/,
  ]);
  const mrp = findHeaderIndex(headers, [
    /^(mrp|price|rate|sellingprice|amount|cost)$/,
    /(mrp|price|rate)/,
  ]);
  const skuNote = findHeaderIndex(headers, [
    /^(netwt|netweight|weight|wt|pack|size|unit|variant|skunote)$/,
    /(netwt|weight|pack|size|unit)/,
  ]);
  const batchLot = findHeaderIndex(headers, [
    /^(batch|batchno|lot|lotno|batchlot)$/,
    /(batch|lot)/,
  ]);
  const mfgDate = findHeaderIndex(headers, [
    /^(mfg|mfgdate|pkd|packed|manufactured|mfd)$/,
    /(mfg|mfd|pkd|packed)/,
  ]);
  const expiryDate = findHeaderIndex(headers, [
    /^(exp|expiry|expirydate|bestbefore|useby)$/,
    /(exp|bestbefore|useby)/,
  ]);
  const copies = findHeaderIndex(headers, [
    /^(copies|qty|quantity|count|labels|printqty)$/,
    /(copies|qty|quantity|count|label)/,
  ]);

  return {
    code: code !== -1 ? code : headers.length > 0 ? 0 : -1,
    productTitle: productTitle !== -1 ? productTitle : headers.length > 1 ? 1 : -1,
    mrp,
    skuNote,
    batchLot,
    mfgDate,
    expiryDate,
    copies,
  };
}

export function mapCsvRowsToLabelItems(
  table: ParsedCsvTable,
  mapping: CsvColumnMapping
): UniqueMrpLabelRow[] {
  if (mapping.code < 0 || table.rows.length === 0) return [];

  const getCell = (row: string[], idx: number): string =>
    idx >= 0 && idx < row.length ? row[idx].trim() : "";

  const result: UniqueMrpLabelRow[] = [];
  for (let i = 0; i < table.rows.length; i++) {
    const r = table.rows[i];
    const code = getCell(r, mapping.code);
    if (!code) continue;

    const rawCopies = Number(getCell(r, mapping.copies));
    const copies =
      Number.isFinite(rawCopies) && rawCopies >= 1
        ? Math.min(MAX_COPIES_PER_ROW, Math.floor(rawCopies))
        : 1;

    result.push({
      rowIndex: i + 1,
      code,
      productTitle: getCell(r, mapping.productTitle),
      mrp: getCell(r, mapping.mrp),
      skuNote: getCell(r, mapping.skuNote),
      batchLot: getCell(r, mapping.batchLot),
      mfgDate: getCell(r, mapping.mfgDate),
      expiryDate: getCell(r, mapping.expiryDate),
      copies,
    });
  }

  return result;
}

export function expandLabelRowsForPrint(rows: UniqueMrpLabelRow[]): {
  expanded: UniqueMrpLabelRow[];
  wasCapped: boolean;
} {
  const expanded: UniqueMrpLabelRow[] = [];
  let wasCapped = false;

  for (const row of rows) {
    for (let c = 0; c < row.copies; c++) {
      if (expanded.length >= MAX_TOTAL_LABELS) {
        wasCapped = true;
        return { expanded, wasCapped };
      }
      expanded.push(row);
    }
  }

  return { expanded, wasCapped };
}

export function resolveBarcodeFormatForValue(
  value: string,
  mode: CsvBarcodeFormatMode
): "EAN13" | "EAN8" | "UPCA" | "QR" | "CODE128" {
  if (mode !== "AUTO") return mode;
  const trimmed = value.trim();
  if (/^(https?:\/\/|upi:\/\/|WIFI:|BEGIN:VCARD)/i.test(trimmed)) return "QR";
  if (/^\d{13}$/.test(trimmed)) return "EAN13";
  if (/^\d{12}$/.test(trimmed)) return "UPCA";
  if (/^\d{8}$/.test(trimmed)) return "EAN8";
  return "CODE128";
}

export async function renderBarcodeCanvasForLabel(
  value: string,
  formatMode: CsvBarcodeFormatMode,
  displayDigits = false
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  const resolved = resolveBarcodeFormatForValue(value, formatMode);

  if (resolved === "QR") {
    await renderQRCode(canvas, value, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    });
    return canvas;
  }

  try {
    await renderJsBarcode(canvas, value, {
      format: resolved,
      lineColor: "#000000",
      background: "#ffffff",
      width: 2.2,
      height: displayDigits ? 66 : 78,
      displayValue: displayDigits,
      fontSize: 16,
      margin: 8,
    });
  } catch {
    // Safe fallback to CODE128 if a row has an invalid EAN/UPC check digit
    await renderJsBarcode(canvas, value, {
      format: "CODE128",
      lineColor: "#000000",
      background: "#ffffff",
      width: 2.2,
      height: displayDigits ? 66 : 78,
      displayValue: displayDigits,
      fontSize: 16,
      margin: 8,
    });
  }

  return canvas;
}

export interface CsvMrpBookletOptions {
  rows: UniqueMrpLabelRow[];
  presetId: BulkA4GridPresetId;
  templateId: RetailStickerTemplateId;
  currency: RetailStickerCurrency;
  storeName: string;
  includeTaxText: boolean;
  showCutGuides: boolean;
  showCodeValue: boolean;
  formatMode: CsvBarcodeFormatMode;
  onProgress?: (current: number, total: number) => void;
}

export function buildRowStickerConfig(
  row: UniqueMrpLabelRow,
  options: Pick<CsvMrpBookletOptions, "templateId" | "currency" | "storeName" | "includeTaxText">
): RetailStickerConfig {
  return {
    enabled: true,
    templateId: options.templateId,
    storeName: options.storeName.trim(),
    productTitle: row.productTitle,
    mrp: row.mrp,
    currency: options.currency,
    includeTaxText: options.includeTaxText,
    batchLot: row.batchLot,
    mfgDate: row.mfgDate,
    expiryDate: row.expiryDate,
    skuNote: row.skuNote,
    showBorder: true,
    showCutGuides: false,
  };
}

export async function renderCsvSamplePreviewCanvas(
  canvas: HTMLCanvasElement,
  row: UniqueMrpLabelRow,
  options: Pick<
    CsvMrpBookletOptions,
    "templateId" | "currency" | "storeName" | "includeTaxText" | "showCodeValue" | "formatMode"
  >
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = 520;
  const h =
    options.templateId === "compact_kirana"
      ? 260
      : options.templateId === "pharmacy_expiry"
        ? 295
        : 310;
  canvas.width = w;
  canvas.height = h;

  const barcodeCanvas = await renderBarcodeCanvasForLabel(row.code, options.formatMode);
  drawRetailStickerOnCanvas(ctx, {
    x: 0,
    y: 0,
    width: w,
    height: h,
    config: buildRowStickerConfig(row, options),
    barcodeSource: barcodeCanvas,
    codeValue: row.code,
    showCodeValue: options.showCodeValue,
    foregroundColor: "#0f172a",
    backgroundColor: "#ffffff",
    overrideCutGuides: false,
  });
}

export async function exportCsvMrpBookletPdf(
  options: CsvMrpBookletOptions
): Promise<{ totalLabels: number; pageCount: number; presetLabel: string; wasCapped: boolean }> {
  const { expanded, wasCapped } = expandLabelRowsForPrint(options.rows);
  if (expanded.length === 0) {
    throw new Error("No valid barcode rows found.");
  }

  const preset =
    BULK_A4_GRID_PRESETS.find((p) => p.id === options.presetId) || BULK_A4_GRID_PRESETS[0];

  const JsPDFClass = await getJsPDF();
  if (!JsPDFClass) {
    throw new Error("PDF engine unavailable.");
  }

  const pdf = new JsPDFClass({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 8;
  const headerH = 12;
  const footerH = 8;
  const gapX = 2.5;
  const gapY = 2.5;

  const usableWidth = pageWidth - marginX * 2;
  const usableHeight = pageHeight - headerH - footerH;
  const cellW = (usableWidth - gapX * (preset.cols - 1)) / preset.cols;
  const cellH = (usableHeight - gapY * (preset.rows - 1)) / preset.rows;

  const perPage = preset.cols * preset.rows;
  const totalPages = Math.max(1, Math.ceil(expanded.length / perPage));

  const drawPageChrome = (pageNum: number) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(30, 41, 59);
    pdf.text(`BARCODER PRO  |  CSV Retail MRP Booklet (${preset.label})`, marginX, 7.5);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `Page ${pageNum} of ${totalPages}  (${expanded.length} unique stickers)`,
      pageWidth - marginX,
      7.5,
      { align: "right" }
    );
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.25);
    pdf.line(marginX, 9.5, pageWidth - marginX, 9.5);

    pdf.setFontSize(6.5);
    pdf.setTextColor(148, 163, 184);
    pdf.text(
      `Generated locally on device • ${new Date().toLocaleDateString()}`,
      marginX,
      pageHeight - 3.5
    );
    if (options.storeName.trim()) {
      pdf.text(
        options.storeName.trim().slice(0, 40),
        pageWidth - marginX,
        pageHeight - 3.5,
        { align: "right" }
      );
    }
  };

  drawPageChrome(1);

  // Cache rendered sticker data URLs per unique source row so repeated `copies` render instantly!
  const stickerCache = new Map<string, string>();
  const pxPerMm = 7;
  const stickerW = Math.max(240, Math.round(cellW * pxPerMm));
  const stickerH = Math.max(140, Math.round(cellH * pxPerMm));
  const reusableStickerCanvas = document.createElement("canvas");
  reusableStickerCanvas.width = stickerW;
  reusableStickerCanvas.height = stickerH;
  const sCtx = reusableStickerCanvas.getContext("2d");

  for (let i = 0; i < expanded.length; i++) {
    const row = expanded[i];
    options.onProgress?.(i + 1, expanded.length);

    if (i > 0 && i % perPage === 0) {
      pdf.addPage();
      drawPageChrome(Math.floor(i / perPage) + 1);
    }

    if (i % 8 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    const indexInPage = i % perPage;
    const col = indexInPage % preset.cols;
    const rowIdx = Math.floor(indexInPage / preset.cols);
    const cellX = marginX + col * (cellW + gapX);
    const cellY = headerH + rowIdx * (cellH + gapY);

    if (options.showCutGuides) {
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.2);
      if (typeof pdf.setLineDashPattern === "function") {
        pdf.setLineDashPattern([1.2, 1.2], 0);
      }
      pdf.rect(cellX, cellY, cellW, cellH);
      if (typeof pdf.setLineDashPattern === "function") {
        pdf.setLineDashPattern([], 0);
      }
    }

    const cacheKey = `${row.rowIndex}:${row.code}:${row.productTitle}:${row.mrp}:${row.batchLot}:${row.mfgDate}:${row.expiryDate}:${row.skuNote}`;
    let imgDataUrl = stickerCache.get(cacheKey);
    if (!imgDataUrl) {
      const barcodeCanvas = await renderBarcodeCanvasForLabel(row.code, options.formatMode);
      if (sCtx) {
        drawRetailStickerOnCanvas(sCtx, {
          x: 0,
          y: 0,
          width: stickerW,
          height: stickerH,
          config: buildRowStickerConfig(row, options),
          barcodeSource: barcodeCanvas,
          codeValue: row.code,
          showCodeValue: options.showCodeValue,
          foregroundColor: "#0f172a",
          backgroundColor: "#ffffff",
          overrideCutGuides: false,
        });
      }
      imgDataUrl = reusableStickerCanvas.toDataURL("image/png");
      stickerCache.set(cacheKey, imgDataUrl);
    }

    pdf.addImage(imgDataUrl, "PNG", cellX, cellY, cellW, cellH, undefined, "FAST");
  }

  const slug = options.storeName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  const fileName = `barcoder-csv-mrp-${preset.id}-${slug || "booklet"}-${Date.now()}.pdf`;
  pdf.save(fileName);

  return {
    totalLabels: expanded.length,
    pageCount: totalPages,
    presetLabel: preset.label,
    wasCapped,
  };
}

function formatRowPriceText(mrp: string, currency: RetailStickerCurrency): string {
  const clean = mrp.trim();
  if (!clean) return "";
  if (/^(rs\.?|₹|\$|€|£|aed|mrp)/i.test(clean)) return clean;
  return `${getCurrencyPrefixSymbol(currency)}${clean}`;
}

export interface CsvThermalBatchOptions {
  rows: UniqueMrpLabelRow[];
  thermalPresetId: Exclude<ThermalRollPresetId, "custom">;
  columnsAcross: 1 | 2;
  currency: RetailStickerCurrency;
  showTitle: boolean;
  showPrice: boolean;
  showCutGuides: boolean;
  showCodeValue: boolean;
  formatMode: CsvBarcodeFormatMode;
  onProgress?: (current: number, total: number) => void;
}

export function buildThermalConfigForCsvRow(
  row: UniqueMrpLabelRow,
  options: Pick<
    CsvThermalBatchOptions,
    "thermalPresetId" | "columnsAcross" | "currency" | "showTitle" | "showPrice" | "showCutGuides"
  >
): ThermalRollConfig {
  const preset =
    THERMAL_ROLL_PRESETS.find((p) => p.id === options.thermalPresetId) ||
    THERMAL_ROLL_PRESETS[0];
  return {
    presetId: preset.id,
    unit: "mm",
    widthMm: preset.widthMm,
    heightMm: preset.heightMm,
    columnsAcross: options.columnsAcross,
    copies: 1,
    gapXMm: preset.defaultGapXMm,
    gapYMm: preset.defaultGapYMm,
    marginMm: 2,
    printerProfile: "xprinter",
    rotate90: false,
    showTitle: options.showTitle,
    productTitle: row.productTitle || row.code,
    showPrice: options.showPrice && Boolean(row.mrp.trim()),
    priceText: formatRowPriceText(row.mrp, options.currency),
    showCutGuides: options.showCutGuides,
  };
}

export async function renderCsvThermalPreviewCanvas(
  canvas: HTMLCanvasElement,
  row: UniqueMrpLabelRow,
  options: Omit<CsvThermalBatchOptions, "rows" | "onProgress">
): Promise<void> {
  const barcodeCanvas = await renderBarcodeCanvasForLabel(
    row.code,
    options.formatMode,
    options.showCodeValue
  );
  const thermalCfg = buildThermalConfigForCsvRow(row, options);
  renderThermalRollPreviewCanvas(
    canvas,
    thermalCfg,
    barcodeCanvas,
    row.code,
    "#000000",
    "#ffffff"
  );
}

export async function exportCsvThermalRollPdf(
  options: CsvThermalBatchOptions
): Promise<{ totalLabels: number; rowPages: number; wasCapped: boolean }> {
  const { expanded, wasCapped } = expandLabelRowsForPrint(options.rows);
  if (expanded.length === 0) {
    throw new Error("No valid barcode rows found.");
  }

  const JsPDFClass = await getJsPDF();
  if (!JsPDFClass) {
    throw new Error("PDF engine unavailable.");
  }

  const preset =
    THERMAL_ROLL_PRESETS.find((p) => p.id === options.thermalPresetId) ||
    THERMAL_ROLL_PRESETS[0];
  const cols = options.columnsAcross === 2 ? 2 : 1;
  const gapX = cols > 1 ? preset.defaultGapXMm : 0;
  const labelW = preset.widthMm;
  const labelH = preset.heightMm;
  const rowW = labelW * cols + gapX * (cols - 1);
  const rowPages = Math.ceil(expanded.length / cols);
  const orientation = rowW > labelH ? "landscape" : "portrait";

  const pdf = new JsPDFClass({
    orientation,
    unit: "mm",
    format: [rowW, labelH],
    compress: true,
  });

  const pxPerMm = 203 / 25.4;
  const cellCanvas = document.createElement("canvas");
  cellCanvas.width = Math.max(220, Math.round(labelW * pxPerMm));
  cellCanvas.height = Math.max(120, Math.round(labelH * pxPerMm));
  const cellCtx = cellCanvas.getContext("2d");
  const cache = new Map<string, string>();

  for (let i = 0; i < expanded.length; i++) {
    const row = expanded[i];
    options.onProgress?.(i + 1, expanded.length);

    if (i > 0 && i % cols === 0) {
      pdf.addPage([rowW, labelH], orientation);
    }
    if (i % 8 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    const cacheKey = `${row.rowIndex}:${row.code}:${row.productTitle}:${row.mrp}:${options.thermalPresetId}:${options.showTitle}:${options.showPrice}:${options.showCutGuides}:${options.showCodeValue}`;
    let dataUrl = cache.get(cacheKey);
    if (!dataUrl) {
      const barcodeCanvas = await renderBarcodeCanvasForLabel(
        row.code,
        options.formatMode,
        options.showCodeValue
      );
      if (cellCtx) {
        const cfg = buildThermalConfigForCsvRow(row, options);
        drawSingleThermalCell(
          cellCtx,
          0,
          0,
          cellCanvas.width,
          cellCanvas.height,
          cfg,
          barcodeCanvas,
          row.code,
          "#000000",
          "#ffffff"
        );
      }
      dataUrl = cellCanvas.toDataURL("image/png");
      cache.set(cacheKey, dataUrl);
    }

    const colIdx = i % cols;
    const xMm = colIdx * (labelW + gapX);
    pdf.addImage(dataUrl, "PNG", xMm, 0, labelW, labelH, undefined, "FAST");
  }

  pdf.save(
    `barcoder-csv-thermal-${Math.round(labelW)}x${Math.round(labelH)}mm-${cols}up-${Date.now()}.pdf`
  );
  return { totalLabels: expanded.length, rowPages, wasCapped };
}

export interface CsvMiniTagsBatchOptions {
  rows: UniqueMrpLabelRow[];
  miniTemplateId: SpecialtyMiniTemplateId;
  miniOutputFormat: CsvMiniOutputFormat;
  storeName: string;
  currency: RetailStickerCurrency;
  showCutGuides: boolean;
  showHoleOrFold: boolean;
  showCodeValue: boolean;
  formatMode: CsvBarcodeFormatMode;
  onProgress?: (current: number, total: number) => void;
}

export function buildMiniConfigForCsvRow(
  row: UniqueMrpLabelRow,
  options: Pick<
    CsvMiniTagsBatchOptions,
    "miniTemplateId" | "storeName" | "currency" | "showCutGuides" | "showHoleOrFold"
  >
): SpecialtyMiniConfig {
  const meta = getMiniPresetMeta(options.miniTemplateId);
  return {
    templateId: options.miniTemplateId,
    storeName: options.storeName.trim() || meta.defaultStore,
    itemTitle: row.productTitle || row.code,
    priceText: formatRowPriceText(row.mrp, options.currency),
    fieldA: row.skuNote,
    fieldB: row.batchLot,
    fieldC: row.expiryDate || row.mfgDate,
    showCutGuides: options.showCutGuides,
    showHoleOrFold: options.showHoleOrFold,
    copies: row.copies,
  };
}

export async function renderCsvMiniPreviewCanvas(
  canvas: HTMLCanvasElement,
  row: UniqueMrpLabelRow,
  options: Omit<CsvMiniTagsBatchOptions, "rows" | "onProgress">
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const meta = getMiniPresetMeta(options.miniTemplateId);
  const scale = 9.5;
  const tagW = Math.round(meta.widthMm * scale);
  const tagH = Math.round(meta.heightMm * scale);
  const pad = 16;

  canvas.width = tagW + pad * 2;
  canvas.height = tagH + pad * 2;

  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const barcodeCanvas = await renderBarcodeCanvasForLabel(
    row.code,
    options.formatMode,
    options.showCodeValue
  );
  const miniCfg = buildMiniConfigForCsvRow(row, options);
  drawSingleMiniTag(ctx, pad, pad, tagW, tagH, miniCfg, barcodeCanvas, row.code);
}

export async function exportCsvMiniTagsPdf(
  options: CsvMiniTagsBatchOptions
): Promise<{ totalLabels: number; pageCount: number; presetLabel: string; wasCapped: boolean }> {
  const { expanded, wasCapped } = expandLabelRowsForPrint(options.rows);
  if (expanded.length === 0) {
    throw new Error("No valid barcode rows found.");
  }

  const JsPDFClass = await getJsPDF();
  if (!JsPDFClass) {
    throw new Error("PDF engine unavailable.");
  }

  const meta = getMiniPresetMeta(options.miniTemplateId);
  const pxPerMm = 11.81;
  const tagCanvas = document.createElement("canvas");
  tagCanvas.width = Math.max(160, Math.round(meta.widthMm * pxPerMm));
  tagCanvas.height = Math.max(96, Math.round(meta.heightMm * pxPerMm));
  const tagCtx = tagCanvas.getContext("2d");
  const cache = new Map<string, string>();

  const renderCachedRowUrl = async (row: UniqueMrpLabelRow): Promise<string> => {
    const cacheKey = `${row.rowIndex}:${row.code}:${row.productTitle}:${row.mrp}:${row.skuNote}:${row.batchLot}:${row.expiryDate}:${options.miniTemplateId}:${options.storeName}:${options.showCutGuides}:${options.showHoleOrFold}:${options.showCodeValue}`;
    const hit = cache.get(cacheKey);
    if (hit) return hit;
    const barcodeCanvas = await renderBarcodeCanvasForLabel(
      row.code,
      options.formatMode,
      options.showCodeValue
    );
    if (tagCtx) {
      drawSingleMiniTag(
        tagCtx,
        0,
        0,
        tagCanvas.width,
        tagCanvas.height,
        buildMiniConfigForCsvRow(row, options),
        barcodeCanvas,
        row.code
      );
    }
    const url = tagCanvas.toDataURL("image/png");
    cache.set(cacheKey, url);
    return url;
  };

  if (options.miniOutputFormat === "thermal_roll") {
    const orientation = meta.widthMm > meta.heightMm ? "landscape" : "portrait";
    const pdf = new JsPDFClass({
      orientation,
      unit: "mm",
      format: [meta.widthMm, meta.heightMm],
      compress: true,
    });

    for (let i = 0; i < expanded.length; i++) {
      options.onProgress?.(i + 1, expanded.length);
      if (i > 0) pdf.addPage([meta.widthMm, meta.heightMm], orientation);
      if (i % 8 === 0) await new Promise((r) => setTimeout(r, 0));
      const imgUrl = await renderCachedRowUrl(expanded[i]);
      pdf.addImage(imgUrl, "PNG", 0, 0, meta.widthMm, meta.heightMm, undefined, "FAST");
    }

    pdf.save(`barcoder-csv-${meta.id}-thermal-${Date.now()}.pdf`);
    return {
      totalLabels: expanded.length,
      pageCount: expanded.length,
      presetLabel: `${meta.label} Thermal`,
      wasCapped,
    };
  }

  // Multi-up A4 Sheet PDF
  const pdf = new JsPDFClass({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const marginX = 10;
  const headerH = 14;
  const cols = meta.a4Cols;
  const rowsPerPage = meta.a4Rows;
  const perPage = cols * rowsPerPage;
  const gapX = Math.max(2, (210 - marginX * 2 - cols * meta.widthMm) / Math.max(1, cols - 1));
  const gapY = Math.max(2, (297 - headerH - 10 - rowsPerPage * meta.heightMm) / Math.max(1, rowsPerPage - 1));
  const totalPages = Math.max(1, Math.ceil(expanded.length / perPage));

  const drawHeader = (pageNum: number) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(30, 41, 59);
    pdf.text(`BARCODER PRO  |  CSV ${meta.label} Sheet (${cols}×${rowsPerPage})`, marginX, 8);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Page ${pageNum} of ${totalPages}  (${expanded.length} tags)`, 210 - marginX, 8, {
      align: "right",
    });
  };
  drawHeader(1);

  for (let i = 0; i < expanded.length; i++) {
    options.onProgress?.(i + 1, expanded.length);
    if (i > 0 && i % perPage === 0) {
      pdf.addPage();
      drawHeader(Math.floor(i / perPage) + 1);
    }
    if (i % 8 === 0) await new Promise((r) => setTimeout(r, 0));

    const idxInPage = i % perPage;
    const c = idxInPage % cols;
    const r = Math.floor(idxInPage / cols);
    const xMm = marginX + c * (meta.widthMm + gapX);
    const yMm = headerH + r * (meta.heightMm + gapY);
    const imgUrl = await renderCachedRowUrl(expanded[i]);
    pdf.addImage(imgUrl, "PNG", xMm, yMm, meta.widthMm, meta.heightMm, undefined, "FAST");
  }

  pdf.save(`barcoder-csv-${meta.id}-a4-${Date.now()}.pdf`);
  return {
    totalLabels: expanded.length,
    pageCount: totalPages,
    presetLabel: `${meta.label} A4`,
    wasCapped,
  };
}
