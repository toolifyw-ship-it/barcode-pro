// ============================================================================
// SAFE CLIENT-SIDE EXCEL (.XLSX) IMPORT & EXPORT HELPER
// ============================================================================
// Lazy-loads `read-excel-file/browser` and `write-excel-file/browser` strictly
// on demand so users who do not use .xlsx incur zero initial bundle overhead.
// 100% browser-side processing — zero files are uploaded to any server.
// ============================================================================

import type { CellObject, Row } from "write-excel-file/browser";

const MAX_EXCEL_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB safety limit
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function isExcelFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  return lowerName.endsWith(".xlsx") || file.type === XLSX_MIME;
}

export function isLegacyXlsFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  return lowerName.endsWith(".xls") && !lowerName.endsWith(".xlsx");
}

function sanitizeSpreadsheetFormula(value: string): string {
  return value.replace(/^[=+\-@\t\r]/, "'$&");
}

function normalizeCellToString(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  if (cell instanceof Date && !Number.isNaN(cell.getTime())) {
    return cell.toISOString().slice(0, 10);
  }
  if (typeof cell === "number") {
    return Number.isFinite(cell) ? String(cell) : "";
  }
  if (typeof cell === "boolean") {
    return cell ? "TRUE" : "FALSE";
  }
  return String(cell).trim();
}

export async function readExcelRows(file: File): Promise<string[][]> {
  if (file.size > MAX_EXCEL_SIZE_BYTES) {
    throw new Error("Excel file is too large (max 5 MB).");
  }
  if (isLegacyXlsFile(file)) {
    throw new Error("Legacy .xls format is not supported. Please save as .xlsx or .csv and upload again.");
  }

  const { readSheet } = await import("read-excel-file/browser");
  const rawRows = await readSheet(file);

  const normalized: string[][] = [];
  for (const row of rawRows) {
    const strRow = row.map(normalizeCellToString);
    if (strRow.some((cell) => cell.length > 0)) {
      normalized.push(strRow);
    }
  }
  return normalized;
}

function escapeCsvCell(value: string): string {
  const safe = sanitizeSpreadsheetFormula(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function rowsToCsv(rows: string[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\n");
}

export function extractBarcodeValuesFromRows(rows: string[][]): string[] {
  if (rows.length === 0) return [];
  const headerTokens = rows[0].map((t) => t.trim().toLowerCase());
  const barcodeColIdx = headerTokens.findIndex((h) =>
    ["barcode", "code", "id", "sku", "data", "value", "upc", "ean", "serial", "number", "item"].some((k) =>
      h.includes(k)
    )
  );
  const hasHeader =
    barcodeColIdx !== -1 ||
    headerTokens.some((h) => Number.isNaN(Number(h)) && h.length > 0 && !/^[0-9a-z\-_]+$/i.test(h));
  const startIndex = hasHeader ? 1 : 0;
  const targetCol = barcodeColIdx !== -1 ? barcodeColIdx : 0;

  const extracted: string[] = [];
  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    const rawVal = row[targetCol] !== undefined && row[targetCol] !== "" ? row[targetCol] : row[0];
    if (rawVal && rawVal.trim().length > 0) {
      extracted.push(sanitizeSpreadsheetFormula(rawVal.trim()));
    }
  }
  return extracted;
}

export interface ExportXlsxParams {
  headers: string[];
  rows: Array<Array<string | number>>;
  fileName: string;
  sheetName?: string;
  columnWidths?: number[];
}

export async function exportRowsToXlsx({
  headers,
  rows,
  fileName,
  sheetName = "BarcoderPro",
  columnWidths,
}: ExportXlsxParams): Promise<void> {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const headerRow: Row = headers.map((label): CellObject => ({
    value: String(label),
    type: String,
    fontWeight: "bold",
    backgroundColor: "#EFF6FF",
    textColor: "#1E3A8A",
    borderColor: "#BFDBFE",
    borderStyle: "thin",
  }));

  const dataRows: Row[] = rows.map((row) =>
    row.map((val): CellObject => {
      if (typeof val === "number" && Number.isFinite(val)) {
        return { value: val, type: Number };
      }
      return {
        value: sanitizeSpreadsheetFormula(String(val ?? "")),
        type: String,
      };
    })
  );

  const safeSheetName = sheetName.replace(/[\\/?*[\]:]/g, "").slice(0, 31) || "Sheet1";
  const safeFileName = fileName.toLowerCase().endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
  const columns = (columnWidths && columnWidths.length === headers.length
    ? columnWidths
    : headers.map((h) => Math.max(14, Math.min(36, h.length + 6)))
  ).map((width) => ({ width }));

  await writeXlsxFile([headerRow, ...dataRows], {
    sheet: safeSheetName,
    columns,
  }).toFile(safeFileName);
}
