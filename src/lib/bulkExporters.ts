import {
  appendVectorTagToSvg,
  getJsPDF,
  getJSZip,
  renderBwipJs,
  renderBwipJsSVG,
  renderJsBarcode,
  renderJsBarcodeSVG,
  renderQRCode,
  renderQRCodeSVG,
} from "./dynamicEngines";
import {
  drawRetailStickerOnCanvas,
  type RetailStickerConfig,
} from "./retailSticker";

export interface BulkBarcodeItem {
  id: string;
  data: string;
  type: string;
  dataUrl: string;
}

export type BulkA4GridPresetId = "24-up" | "30-up" | "40-up" | "10-up";

export interface BulkA4GridPreset {
  id: BulkA4GridPresetId;
  label: string;
  cols: number;
  rows: number;
  description: string;
}

export const BULK_A4_GRID_PRESETS: BulkA4GridPreset[] = [
  {
    id: "24-up",
    label: "24-up (3x8)",
    cols: 3,
    rows: 8,
    description: "Standard A4 Sticker Sheet (63.5 x 33.9 mm)",
  },
  {
    id: "30-up",
    label: "30-up (3x10)",
    cols: 3,
    rows: 10,
    description: "Retail & Product Tag Sheet",
  },
  {
    id: "40-up",
    label: "40-up (4x10)",
    cols: 4,
    rows: 10,
    description: "Mini Inventory & Asset Stickers",
  },
  {
    id: "10-up",
    label: "10-up (2x5)",
    cols: 2,
    rows: 5,
    description: "Large Shipping & Carton Labels",
  },
];

const BWIP_TYPES = new Set([
  "PDF417",
  "DATAMATRIX",
  "AZTEC",
  "CODE93",
  "UPCE",
  "PHARMACODE",
  "CODABAR",
  "GS1_128",
  "ISBN",
  "POSTNET",
]);

function mapTypeToBcid(type: string): string {
  if (type === "DATAMATRIX") return "datamatrix";
  if (type === "AZTEC") return "azteccode";
  if (type === "GS1_128") return "gs1-128";
  if (type === "UPCE") return "upce";
  if (type === "CODABAR") return "rationalizedCodabar";
  return type.toLowerCase();
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates crisp True Vector SVG markup for a single bulk barcode item.
 */
export async function buildBulkItemVectorSvg(
  item: BulkBarcodeItem,
  options: {
    scaleFactor: number;
    displayValue: boolean;
    customLabelTag?: string;
  }
): Promise<string> {
  const { scaleFactor, displayValue, customLabelTag = "" } = options;
  let svgMarkup = "";

  if (item.type === "QR") {
    svgMarkup = await renderQRCodeSVG(item.data, {
      width: Math.round(160 * Math.max(1, scaleFactor)),
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });
  } else if (BWIP_TYPES.has(item.type)) {
    const bcid = mapTypeToBcid(item.type);
    try {
      svgMarkup = await renderBwipJsSVG({
        bcid,
        text: item.data,
        scale: Math.max(2, Math.round(scaleFactor)),
        includetext: displayValue,
        textxalign: "center",
        barcolor: "000000",
        backgroundcolor: "ffffff",
      });
    } catch {
      svgMarkup = await renderJsBarcodeSVG(item.data, {
        format: "CODE128",
        lineColor: "#000000",
        width: Math.max(1.5, scaleFactor),
        height: Math.round(42 * Math.max(1, scaleFactor * 0.7)),
        displayValue,
        fontSize: 12,
        margin: 10,
        background: "#ffffff",
      });
    }
  } else {
    try {
      svgMarkup = await renderJsBarcodeSVG(item.data, {
        format: item.type === "MSI" ? "MSI" : item.type,
        lineColor: "#000000",
        width: Math.max(1.5, scaleFactor),
        height: Math.round(42 * Math.max(1, scaleFactor * 0.7)),
        displayValue,
        fontSize: 12,
        margin: 10,
        background: "#ffffff",
      });
    } catch {
      svgMarkup = await renderJsBarcodeSVG(item.data, {
        format: "CODE128",
        lineColor: "#000000",
        width: Math.max(1.5, scaleFactor),
        height: Math.round(42 * Math.max(1, scaleFactor * 0.7)),
        displayValue,
        fontSize: 12,
        margin: 10,
        background: "#ffffff",
      });
    }
  }

  if (customLabelTag.trim()) {
    svgMarkup = appendVectorTagToSvg(svgMarkup, customLabelTag, "#000000", "#ffffff");
  }

  return svgMarkup;
}

/**
 * Renders a high-resolution offscreen canvas for reliable multi-page A4 PDF placement.
 */
async function renderBulkItemCanvas(
  item: BulkBarcodeItem,
  options: {
    scaleFactor: number;
    displayValue: boolean;
  }
): Promise<HTMLCanvasElement> {
  const { scaleFactor, displayValue } = options;
  const tempCanvas = document.createElement("canvas");
  const effectiveScale = Math.max(2, scaleFactor);

  if (item.type === "QR") {
    await renderQRCode(tempCanvas, item.data, {
      width: Math.round(160 * effectiveScale),
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });
  } else if (BWIP_TYPES.has(item.type)) {
    const bcid = mapTypeToBcid(item.type);
    try {
      await renderBwipJs(tempCanvas, {
        bcid,
        text: item.data,
        scale: Math.max(2, Math.round(1.5 * effectiveScale)),
        includetext: displayValue,
        textxalign: "center",
        backgroundcolor: "ffffff",
      });
    } catch {
      await renderJsBarcode(tempCanvas, item.data, {
        format: "CODE128",
        lineColor: "#000000",
        width: Math.max(1.5, effectiveScale),
        height: Math.round(42 * effectiveScale),
        displayValue,
        fontSize: 14,
        margin: 10,
        background: "#ffffff",
      });
    }
  } else {
    try {
      await renderJsBarcode(tempCanvas, item.data, {
        format: item.type === "MSI" ? "MSI" : item.type,
        lineColor: "#000000",
        width: Math.max(1.5, effectiveScale),
        height: Math.round(42 * effectiveScale),
        displayValue,
        fontSize: 14,
        margin: 10,
        background: "#ffffff",
      });
    } catch {
      await renderJsBarcode(tempCanvas, item.data, {
        format: "CODE128",
        lineColor: "#000000",
        width: Math.max(1.5, effectiveScale),
        height: Math.round(42 * effectiveScale),
        displayValue,
        fontSize: 14,
        margin: 10,
        background: "#ffffff",
      });
    }
  }

  return tempCanvas;
}

/**
 * Packages all bulk items as infinite-resolution True Vector .svg files inside a ZIP archive.
 */
export async function exportBulkVectorSvgZip(params: {
  items: BulkBarcodeItem[];
  scaleFactor: number;
  displayValue: boolean;
  customPrefix: string;
  customLabelTag?: string;
  onProgress?: (current: number, total: number) => void;
}): Promise<void> {
  const { items, scaleFactor, displayValue, customPrefix, customLabelTag = "", onProgress } = params;
  if (items.length === 0) return;

  const JSZipClass = await getJSZip();
  const zip = new JSZipClass();
  const folder = zip.folder("BarcoderPro_VectorSVG") || zip;
  const prefix = customPrefix.trim() ? `${customPrefix.trim()}_` : "";

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    onProgress?.(i + 1, items.length);
    if (i % 12 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    const svgMarkup = await buildBulkItemVectorSvg(item, {
      scaleFactor,
      displayValue,
      customLabelTag,
    });
    const sanitized =
      item.data.slice(0, 20).replace(/[^a-zA-Z0-9_-]/g, "_") || `item_${i + 1}`;
    const filename = `${prefix}${String(i + 1).padStart(3, "0")}_${item.type}_${sanitized}.svg`;
    folder.file(filename, svgMarkup);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(zipBlob, `${prefix}BarcoderPro_VectorSVG_${Date.now()}.zip`);
}

/**
 * Builds and downloads a paginated Multi-Page A4 PDF Sticker Booklet (210 x 297 mm)
 * supporting 24-up, 30-up, 40-up, and 10-up grid layouts with optional cut guides and custom label tag.
 */
export async function exportBulkA4PdfBooklet(params: {
  items: BulkBarcodeItem[];
  presetId: BulkA4GridPresetId;
  scaleFactor: number;
  displayValue: boolean;
  showCutGuides: boolean;
  customPrefix: string;
  customLabelTag?: string;
  retailSticker?: RetailStickerConfig;
  onProgress?: (current: number, total: number) => void;
}): Promise<{ pageCount: number; presetLabel: string }> {
  const {
    items,
    presetId,
    scaleFactor,
    displayValue,
    showCutGuides,
    customPrefix,
    customLabelTag = "",
    retailSticker,
    onProgress,
  } = params;

  const preset =
    BULK_A4_GRID_PRESETS.find((p) => p.id === presetId) || BULK_A4_GRID_PRESETS[0];

  const JsPDFClass = await getJsPDF();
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
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const cleanTag = customLabelTag.trim();
  const prefix = customPrefix.trim() ? `${customPrefix.trim()}_` : "";

  const drawPageChrome = (pageNum: number) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(30, 41, 59);
    pdf.text(
      `BARCODER PRO  |  Bulk Sticker Booklet (${preset.label})`,
      marginX,
      7.5
    );
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `Page ${pageNum} of ${totalPages}  (${items.length} labels)`,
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
    if (cleanTag) {
      pdf.text(`Label Tag: ${cleanTag.slice(0, 42)}`, pageWidth - marginX, pageHeight - 3.5, {
        align: "right",
      });
    }
  };

  drawPageChrome(1);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    onProgress?.(i + 1, items.length);

    if (i > 0 && i % perPage === 0) {
      pdf.addPage();
      const pageNum = Math.floor(i / perPage) + 1;
      drawPageChrome(pageNum);
    }

    if (i % 8 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    const indexInPage = i % perPage;
    const col = indexInPage % preset.cols;
    const row = Math.floor(indexInPage / preset.cols);

    const cellX = marginX + col * (cellW + gapX);
    const cellY = headerH + row * (cellH + gapY);

    if (showCutGuides) {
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

    const canvas = await renderBulkItemCanvas(item, {
      scaleFactor,
      displayValue: retailSticker?.enabled ? false : displayValue,
    });

    if (retailSticker?.enabled) {
      const stickerCanvas = document.createElement("canvas");
      const pxPerMm = 7;
      stickerCanvas.width = Math.max(220, Math.round(cellW * pxPerMm));
      stickerCanvas.height = Math.max(130, Math.round(cellH * pxPerMm));
      const sCtx = stickerCanvas.getContext("2d");
      if (sCtx) {
        drawRetailStickerOnCanvas(sCtx, {
          x: 0,
          y: 0,
          width: stickerCanvas.width,
          height: stickerCanvas.height,
          config: retailSticker,
          barcodeSource: canvas,
          codeValue: item.data,
          showCodeValue: displayValue,
          foregroundColor: "#0f172a",
          backgroundColor: "#ffffff",
          overrideCutGuides: false,
        });
      }
      pdf.addImage(
        stickerCanvas.toDataURL("image/png"),
        "PNG",
        cellX,
        cellY,
        cellW,
        cellH,
        undefined,
        "FAST"
      );
      continue;
    }

    const imgDataUrl = canvas.toDataURL("image/png");

    const padX = 2.0;
    const padY = 1.8;
    const tagReserveH = cleanTag ? 3.8 : 0;
    const availW = Math.max(8, cellW - padX * 2);
    const availH = Math.max(8, cellH - padY * 2 - tagReserveH);

    const ratio = canvas.width > 0 && canvas.height > 0 ? canvas.width / canvas.height : 2;
    let drawW = availW;
    let drawH = drawW / ratio;

    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * ratio;
    }

    const imgX = cellX + (cellW - drawW) / 2;
    const imgY = cellY + padY + (availH - drawH) / 2;

    pdf.addImage(imgDataUrl, "PNG", imgX, imgY, drawW, drawH, undefined, "FAST");

    if (cleanTag) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(preset.cols >= 4 ? 5.5 : 6.5);
      pdf.setTextColor(30, 41, 59);
      const maxChars = preset.cols >= 4 ? 22 : preset.cols === 3 ? 28 : 42;
      const truncatedTag =
        cleanTag.length > maxChars ? `${cleanTag.slice(0, maxChars - 1)}…` : cleanTag;
      pdf.text(truncatedTag, cellX + cellW / 2, cellY + cellH - 1.7, {
        align: "center",
      });
    }
  }

  pdf.save(`${prefix}BarcoderPro_A4_Booklet_${preset.id}_${Date.now()}.pdf`);
  return { pageCount: totalPages, presetLabel: preset.label };
}
