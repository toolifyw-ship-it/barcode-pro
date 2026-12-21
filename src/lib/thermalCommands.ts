// ============================================================================
// ZPL II (ZEBRA) & TSPL (TSC / GODEX) INDUSTRIAL THERMAL PRINTER GENERATOR
// ============================================================================
// Generates real, ready-to-spool printer command scripts synchronized with
// Barcoder Pro DPI, rotation, X-dimension scale, symbology, and label tag.
// ============================================================================

export type ThermalLanguage = "zpl" | "tspl";
export type ThermalLabelPresetId = "50x25" | "100x50" | "100x150";

export interface ThermalCommandOptions {
  language: ThermalLanguage;
  barcodeType: string;
  payload: string;
  customLabelTag?: string;
  dpi: 203 | 300 | 600;
  rotation: 0 | 90 | 180 | 270;
  scaleFactor: number;
  labelPreset: ThermalLabelPresetId;
}

const PRESET_DIMENSIONS: Record<ThermalLabelPresetId, { widthMm: number; heightMm: number }> = {
  "50x25": { widthMm: 50, heightMm: 25 },
  "100x50": { widthMm: 100, heightMm: 50 },
  "100x150": { widthMm: 100, heightMm: 150 },
};

function sanitizeZplField(val: string): string {
  return (val || "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\^~]/g, "")
    .trim();
}

function sanitizeTsplField(val: string): string {
  return (val || "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/"/g, "'")
    .trim();
}

export function generateThermalPrinterScript(opts: ThermalCommandOptions): string {
  const { widthMm, heightMm } = PRESET_DIMENSIONS[opts.labelPreset] || PRESET_DIMENSIONS["100x50"];
  const dotsPerMm = opts.dpi === 203 ? 8 : opts.dpi === 600 ? 23.62 : 11.81;
  const widthDots = Math.round(widthMm * dotsPerMm);
  const heightDots = Math.round(heightMm * dotsPerMm);
  const marginX = Math.round(6 * dotsPerMm);
  const marginY = Math.round(4 * dotsPerMm);

  const rawPayload = opts.payload.trim() || "Barcoder-2026";
  const rawTag = (opts.customLabelTag || "").trim();
  const moduleDots = Math.max(2, Math.min(8, Math.round((opts.scaleFactor * dotsPerMm) / 8)));
  const barHeightDots = Math.round(Math.min(heightDots * 0.52, Math.max(60, 14 * dotsPerMm)));
  const tagFontDots = Math.max(20, Math.round(3.2 * dotsPerMm));
  const tagY = marginY + barHeightDots + Math.round(7 * dotsPerMm);

  if (opts.language === "zpl") {
    const rotChar =
      opts.rotation === 90 ? "R" : opts.rotation === 180 ? "I" : opts.rotation === 270 ? "B" : "N";
    const safeData = sanitizeZplField(rawPayload);
    const safeTag = sanitizeZplField(rawTag);

    let barcodeCmd = `^FO${marginX},${marginY}^BC${rotChar},${barHeightDots},Y,N,N^FD${safeData}^FS`;
    if (opts.barcodeType === "QR") {
      const mag = Math.max(3, Math.min(10, Math.round((opts.scaleFactor + 1) * (dotsPerMm / 8))));
      barcodeCmd = `^FO${marginX},${marginY}^BQ${rotChar},2,${mag}^FDQA,${safeData}^FS`;
    } else if (opts.barcodeType === "DATAMATRIX") {
      const cellDots = Math.max(4, Math.round(moduleDots * 2));
      barcodeCmd = `^FO${marginX},${marginY}^BX${rotChar},${cellDots},200^FD${safeData}^FS`;
    } else if (opts.barcodeType === "PDF417") {
      barcodeCmd = `^FO${marginX},${marginY}^B7${rotChar},${Math.max(4, moduleDots * 2)},3,2,4,N^FD${safeData}^FS`;
    } else if (opts.barcodeType === "AZTEC") {
      barcodeCmd = `^FO${marginX},${marginY}^BO${rotChar},${Math.max(3, moduleDots * 2)},N,0,N,1,0^FD${safeData}^FS`;
    } else if (opts.barcodeType === "EAN13") {
      barcodeCmd = `^FO${marginX},${marginY}^BE${rotChar},${barHeightDots},Y,N^FD${safeData}^FS`;
    } else if (opts.barcodeType === "EAN8") {
      barcodeCmd = `^FO${marginX},${marginY}^B8${rotChar},${barHeightDots},Y,N^FD${safeData}^FS`;
    } else if (opts.barcodeType === "UPC" || opts.barcodeType === "UPCE") {
      barcodeCmd = `^FO${marginX},${marginY}^BU${rotChar},${barHeightDots},Y,N,Y^FD${safeData}^FS`;
    } else if (opts.barcodeType === "CODE39") {
      barcodeCmd = `^FO${marginX},${marginY}^B3${rotChar},N,${barHeightDots},Y,N^FD${safeData}^FS`;
    } else if (opts.barcodeType === "ITF") {
      barcodeCmd = `^FO${marginX},${marginY}^B2${rotChar},${barHeightDots},Y,N,N^FD${safeData}^FS`;
    } else if (opts.barcodeType === "CODABAR") {
      barcodeCmd = `^FO${marginX},${marginY}^BK${rotChar},N,${barHeightDots},Y,N,A,A^FD${safeData}^FS`;
    }

    const lines = [
      "^XA",
      `^PW${widthDots}`,
      `^LL${heightDots}`,
      "^CI28",
      `^BY${moduleDots},3,${barHeightDots}`,
      barcodeCmd,
    ];
    if (safeTag) {
      const qrSafeTagY = opts.barcodeType === "QR" ? Math.min(heightDots - tagFontDots - 10, marginY + Math.round(18 * dotsPerMm)) : Math.min(heightDots - tagFontDots - 10, tagY);
      lines.push(`^FO${marginX},${qrSafeTagY}^A0N,${tagFontDots},${Math.round(tagFontDots * 0.9)}^FD${safeTag}^FS`);
    }
    lines.push("^PQ1,0,1,Y", "^XZ");
    return lines.join("\n");
  }

  // TSPL (TSC / Godex / Argox)
  const safeDataTspl = sanitizeTsplField(rawPayload);
  const safeTagTspl = sanitizeTsplField(rawTag);
  const tsplLines = [
    `SIZE ${widthMm} mm, ${heightMm} mm`,
    "GAP 2 mm, 0 mm",
    "DIRECTION 1,0",
    "REFERENCE 0,0",
    "CLS",
  ];

  if (opts.barcodeType === "QR") {
    const cellSize = Math.max(3, Math.min(10, Math.round(opts.scaleFactor * 2)));
    tsplLines.push(`QRCODE ${marginX},${marginY},H,${cellSize},A,${opts.rotation},M2,"${safeDataTspl}"`);
  } else if (opts.barcodeType === "DATAMATRIX") {
    tsplLines.push(`DMATRIX ${marginX},${marginY},${Math.round(16 * dotsPerMm)},${Math.round(16 * dotsPerMm)},"${safeDataTspl}"`);
  } else if (opts.barcodeType === "PDF417") {
    tsplLines.push(`PDF417 ${marginX},${marginY},${Math.round(widthDots * 0.7)},${barHeightDots},${opts.rotation},"${safeDataTspl}"`);
  } else {
    const tsplSymMap: Record<string, string> = {
      CODE128: "128",
      GS1_128: "128",
      CODE39: "39",
      CODE93: "93",
      EAN13: "EAN13",
      EAN8: "EAN8",
      UPC: "UPCA",
      UPCE: "UPCE",
      ITF: "ITF14",
      CODABAR: "CODA",
    };
    const sym = tsplSymMap[opts.barcodeType] || "128";
    tsplLines.push(
      `BARCODE ${marginX},${marginY},"${sym}",${barHeightDots},1,${opts.rotation},${moduleDots},${moduleDots * 2},"${safeDataTspl}"`
    );
  }

  if (safeTagTspl) {
    const tsplTagY = opts.barcodeType === "QR" ? Math.min(heightDots - 32, marginY + Math.round(18 * dotsPerMm)) : Math.min(heightDots - 32, tagY);
    tsplLines.push(`TEXT ${marginX},${tsplTagY},"3",0,1,1,"${safeTagTspl}"`);
  }

  tsplLines.push("PRINT 1,1");
  return tsplLines.join("\n");
}
