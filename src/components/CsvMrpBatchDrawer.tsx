import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  FileText,
  Gem,
  Printer,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  BULK_A4_GRID_PRESETS,
  type BulkA4GridPresetId,
} from "../lib/bulkExporters";
import {
  RETAIL_CURRENCY_OPTIONS,
  RETAIL_STICKER_TEMPLATES,
  type RetailStickerCurrency,
  type RetailStickerTemplateId,
} from "../lib/retailSticker";
import {
  detectCsvColumnMapping,
  expandLabelRowsForPrint,
  exportCsvMiniTagsPdf,
  exportCsvMrpBookletPdf,
  exportCsvThermalRollPdf,
  mapCsvRowsToLabelItems,
  MAX_TOTAL_LABELS,
  parseCsvTable,
  renderCsvMiniPreviewCanvas,
  renderCsvSamplePreviewCanvas,
  renderCsvThermalPreviewCanvas,
  SAMPLE_MRP_CSV,
  SAMPLE_SPECIALTY_CSV,
  type CsvBarcodeFormatMode,
  type CsvBatchOutputMode,
  type CsvColumnMapping,
  type CsvMiniOutputFormat,
} from "../lib/csvMrpBatch";
import {
  THERMAL_ROLL_PRESETS,
  type ThermalRollPresetId,
} from "../lib/thermalRollLabel";
import {
  SPECIALTY_MINI_PRESETS,
  getMiniPresetMeta,
  type SpecialtyMiniTemplateId,
} from "../lib/specialtyMiniLabels";
import {
  BARCODER_BRAND_KIT_EVENT,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";
import {
  exportRowsToXlsx,
  isExcelFile,
  isLegacyXlsFile,
  readExcelRows,
  rowsToCsv,
} from "../lib/excelHelper";

const CSV_MRP_DRAFT_KEY = "barcoderpro_csv_mrp_draft_v1";
const CSV_MRP_SAVED_KEY = "barcoderpro_csv_mrp_saved_v1";
const MAX_SAVED_CSV_TEMPLATES = 6;
const MAX_PERSIST_CSV_CHARS = 200_000;

interface CsvMrpDraftState {
  rawCsv: string;
  storeName: string;
  templateId: RetailStickerTemplateId;
  currency: RetailStickerCurrency;
  presetId: BulkA4GridPresetId;
  formatMode: CsvBarcodeFormatMode;
  includeTaxText: boolean;
  showCutGuides: boolean;
  showCodeValue: boolean;
  outputMode?: CsvBatchOutputMode;
  thermalPresetId?: Exclude<ThermalRollPresetId, "custom">;
  thermalColsAcross?: 1 | 2;
  thermalShowTitle?: boolean;
  thermalShowPrice?: boolean;
  miniTemplateId?: SpecialtyMiniTemplateId;
  miniOutputFormat?: CsvMiniOutputFormat;
  miniShowFoldOrHole?: boolean;
}

interface SavedCsvTemplatePreset {
  id: string;
  label: string;
  rowCount: number;
  savedAt: string;
  state: CsvMrpDraftState;
}

function loadCsvDraft(): Partial<CsvMrpDraftState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CSV_MRP_DRAFT_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<CsvMrpDraftState>;
  } catch {
    return {};
  }
}

function loadSavedCsvTemplates(): SavedCsvTemplatePreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CSV_MRP_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_CSV_TEMPLATES) : [];
  } catch {
    return [];
  }
}

interface CsvMrpBatchDrawerProps {
  isDarkMode: boolean;
  defaultStoreName: string;
  defaultTemplateId: RetailStickerTemplateId;
  defaultCurrency: RetailStickerCurrency;
  showToast: (msg: string) => void;
  embeddedInTab?: boolean;
}

const MAPPING_FIELDS: Array<{ key: keyof CsvColumnMapping; label: string; required?: boolean }> = [
  { key: "code", label: "Barcode / SKU", required: true },
  { key: "productTitle", label: "Product / Item Title" },
  { key: "mrp", label: "MRP / Price" },
  { key: "skuNote", label: "Net Wt / Purity / Size" },
  { key: "batchLot", label: "Batch / Wt / Color" },
  { key: "mfgDate", label: "MFG Date" },
  { key: "expiryDate", label: "EXP / HUID / Care" },
  { key: "copies", label: "Copies / Qty" },
];

export const CsvMrpBatchDrawer: React.FC<CsvMrpBatchDrawerProps> = ({
  isDarkMode,
  defaultStoreName,
  defaultTemplateId,
  defaultCurrency,
  showToast,
  embeddedInTab = false,
}) => {
  const initialDraft = useMemo(() => loadCsvDraft(), []);
  const initialBrandKit = useMemo(() => loadShopBrandKit(), []);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const expanded = embeddedInTab ? true : isExpanded;
  const [rawCsv, setRawCsv] = useState<string>(initialDraft.rawCsv || "");
  const [mapping, setMapping] = useState<CsvColumnMapping>({
    code: -1,
    productTitle: -1,
    mrp: -1,
    skuNote: -1,
    batchLot: -1,
    mfgDate: -1,
    expiryDate: -1,
    copies: -1,
  });

  const [outputMode, setOutputMode] = useState<CsvBatchOutputMode>(
    initialDraft.outputMode || "a4_mrp"
  );
  const [storeName, setStoreName] = useState<string>(
    initialDraft.storeName ?? (initialBrandKit.enabled && initialBrandKit.shopName ? initialBrandKit.shopName : defaultStoreName)
  );
  const [templateId, setTemplateId] = useState<RetailStickerTemplateId>(
    initialDraft.templateId || defaultTemplateId
  );
  const [currency, setCurrency] = useState<RetailStickerCurrency>(
    initialDraft.currency || (initialBrandKit.enabled ? initialBrandKit.currency : defaultCurrency)
  );
  const [presetId, setPresetId] = useState<BulkA4GridPresetId>(initialDraft.presetId || "24-up");
  const [formatMode, setFormatMode] = useState<CsvBarcodeFormatMode>(
    initialDraft.formatMode || "AUTO"
  );
  const [includeTaxText, setIncludeTaxText] = useState<boolean>(
    initialDraft.includeTaxText ?? (initialBrandKit.enabled ? initialBrandKit.includeTaxText : true)
  );
  const [showCutGuides, setShowCutGuides] = useState<boolean>(
    initialDraft.showCutGuides ?? true
  );
  const [showCodeValue, setShowCodeValue] = useState<boolean>(
    initialDraft.showCodeValue ?? true
  );

  // Thermal Roll CSV Batch Options
  const [thermalPresetId, setThermalPresetId] = useState<Exclude<ThermalRollPresetId, "custom">>(
    initialDraft.thermalPresetId ||
      (initialBrandKit.enabled ? initialBrandKit.preferredThermalPreset : "50x25")
  );
  const [thermalColsAcross, setThermalColsAcross] = useState<1 | 2>(
    initialDraft.thermalColsAcross || 1
  );
  const [thermalShowTitle, setThermalShowTitle] = useState<boolean>(
    initialDraft.thermalShowTitle ?? true
  );
  const [thermalShowPrice, setThermalShowPrice] = useState<boolean>(
    initialDraft.thermalShowPrice ?? true
  );

  // Specialty Mini Tags CSV Batch Options
  const [miniTemplateId, setMiniTemplateId] = useState<SpecialtyMiniTemplateId>(
    initialDraft.miniTemplateId ||
      (initialBrandKit.enabled ? initialBrandKit.preferredMiniPreset : "jewelry_tag")
  );
  const [miniOutputFormat, setMiniOutputFormat] = useState<CsvMiniOutputFormat>(
    initialDraft.miniOutputFormat || "a4_sheet"
  );
  const [miniShowFoldOrHole, setMiniShowFoldOrHole] = useState<boolean>(
    initialDraft.miniShowFoldOrHole ?? true
  );

  const [savedTemplates, setSavedTemplates] = useState<SavedCsvTemplatePreset[]>(() =>
    loadSavedCsvTemplates()
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!storeName.trim() && defaultStoreName.trim()) {
      setStoreName(defaultStoreName);
    }
  }, [defaultStoreName, storeName]);

  // Listen for Shop Brand Kit broadcasts
  useEffect(() => {
    const onKitUpdate = (e: Event) => {
      const detail = (e as CustomEvent<ShopBrandKit>).detail;
      if (!detail || !detail.enabled) return;
      if (detail.shopName) setStoreName(detail.shopName);
      setCurrency(detail.currency);
      setIncludeTaxText(detail.includeTaxText);
      setThermalPresetId(detail.preferredThermalPreset);
      setMiniTemplateId(detail.preferredMiniPreset);
    };
    window.addEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
    return () => window.removeEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
  }, []);

  // Auto-save active CSV Batch draft to localStorage
  useEffect(() => {
    try {
      const draft: CsvMrpDraftState = {
        rawCsv: rawCsv.length <= MAX_PERSIST_CSV_CHARS ? rawCsv : "",
        storeName,
        templateId,
        currency,
        presetId,
        formatMode,
        includeTaxText,
        showCutGuides,
        showCodeValue,
        outputMode,
        thermalPresetId,
        thermalColsAcross,
        thermalShowTitle,
        thermalShowPrice,
        miniTemplateId,
        miniOutputFormat,
        miniShowFoldOrHole,
      };
      localStorage.setItem(CSV_MRP_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [
    rawCsv,
    storeName,
    templateId,
    currency,
    presetId,
    formatMode,
    includeTaxText,
    showCutGuides,
    showCodeValue,
    outputMode,
    thermalPresetId,
    thermalColsAcross,
    thermalShowTitle,
    thermalShowPrice,
    miniTemplateId,
    miniOutputFormat,
    miniShowFoldOrHole,
  ]);

  // Persist saved named CSV templates
  useEffect(() => {
    try {
      localStorage.setItem(CSV_MRP_SAVED_KEY, JSON.stringify(savedTemplates));
    } catch {
      // Ignore storage errors
    }
  }, [savedTemplates]);

  // Deep-link auto-open from SEO landing page (?drawer=csv-mrp|csv-batch|csv-thermal|csv-mini)
  useEffect(() => {
    const checkDeepLink = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const drawer = params.get("drawer");
        if (
          drawer !== "csv-mrp" &&
          drawer !== "csv-batch" &&
          drawer !== "csv-thermal" &&
          drawer !== "csv-mini"
        ) {
          return;
        }
        setIsExpanded(true);
        if (drawer === "csv-thermal") setOutputMode("thermal_roll");
        if (drawer === "csv-mini") setOutputMode("mini_tags");
        window.setTimeout(() => {
          containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      } catch {
        // Ignore malformed URL query
      }
    };
    checkDeepLink();
    window.addEventListener("popstate", checkDeepLink);
    return () => window.removeEventListener("popstate", checkDeepLink);
  }, []);

  const parsedTable = useMemo(() => parseCsvTable(rawCsv), [rawCsv]);

  useEffect(() => {
    if (parsedTable.headers.length > 0) {
      setMapping(detectCsvColumnMapping(parsedTable.headers));
    }
  }, [parsedTable.headers.join("\u0001")]);

  const mappedRows = useMemo(
    () => mapCsvRowsToLabelItems(parsedTable, mapping),
    [parsedTable, mapping]
  );

  const handleSaveTemplate = () => {
    if (!rawCsv.trim() || mappedRows.length === 0) {
      showToast("Add at least one CSV row before saving a template.");
      return;
    }
    if (rawCsv.length > MAX_PERSIST_CSV_CHARS) {
      showToast("CSV is too large to save locally (max 200 KB).");
      return;
    }
    const base = storeName.trim() || mappedRows[0]?.productTitle || "CSV Batch";
    const label = `${base.slice(0, 18)} (${mappedRows.length} SKUs)`;
    const item: SavedCsvTemplatePreset = {
      id: `csv-${Date.now()}`,
      label,
      rowCount: mappedRows.length,
      savedAt: new Date().toLocaleDateString(),
      state: {
        rawCsv,
        storeName,
        templateId,
        currency,
        presetId,
        formatMode,
        includeTaxText,
        showCutGuides,
        showCodeValue,
        outputMode,
        thermalPresetId,
        thermalColsAcross,
        thermalShowTitle,
        thermalShowPrice,
        miniTemplateId,
        miniOutputFormat,
        miniShowFoldOrHole,
      },
    };
    setSavedTemplates((prev) =>
      [item, ...prev.filter((t) => t.label !== label)].slice(0, MAX_SAVED_CSV_TEMPLATES)
    );
    showToast(`Saved CSV template "${label}" locally!`);
  };

  const handleLoadTemplate = (tpl: SavedCsvTemplatePreset) => {
    setRawCsv(tpl.state.rawCsv);
    setStoreName(tpl.state.storeName);
    setTemplateId(tpl.state.templateId);
    setCurrency(tpl.state.currency);
    setPresetId(tpl.state.presetId);
    setFormatMode(tpl.state.formatMode);
    setIncludeTaxText(tpl.state.includeTaxText);
    setShowCutGuides(tpl.state.showCutGuides);
    setShowCodeValue(tpl.state.showCodeValue);
    if (tpl.state.outputMode) setOutputMode(tpl.state.outputMode);
    if (tpl.state.thermalPresetId) setThermalPresetId(tpl.state.thermalPresetId);
    if (tpl.state.thermalColsAcross) setThermalColsAcross(tpl.state.thermalColsAcross);
    if (typeof tpl.state.thermalShowTitle === "boolean") {
      setThermalShowTitle(tpl.state.thermalShowTitle);
    }
    if (typeof tpl.state.thermalShowPrice === "boolean") {
      setThermalShowPrice(tpl.state.thermalShowPrice);
    }
    if (tpl.state.miniTemplateId) setMiniTemplateId(tpl.state.miniTemplateId);
    if (tpl.state.miniOutputFormat) setMiniOutputFormat(tpl.state.miniOutputFormat);
    if (typeof tpl.state.miniShowFoldOrHole === "boolean") {
      setMiniShowFoldOrHole(tpl.state.miniShowFoldOrHole);
    }
    showToast(`Loaded "${tpl.label}"!`);
  };

  const handleDeleteTemplate = (id: string) => {
    setSavedTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast("Removed saved CSV template.");
  };

  const printSummary = useMemo(() => {
    const { expanded: expandedRows, wasCapped } = expandLabelRowsForPrint(mappedRows);
    let pageCount = 0;
    if (expandedRows.length > 0) {
      if (outputMode === "a4_mrp") {
        const preset =
          BULK_A4_GRID_PRESETS.find((p) => p.id === presetId) || BULK_A4_GRID_PRESETS[0];
        pageCount = Math.ceil(expandedRows.length / (preset.cols * preset.rows));
      } else if (outputMode === "thermal_roll") {
        pageCount = Math.ceil(expandedRows.length / thermalColsAcross);
      } else {
        const meta = getMiniPresetMeta(miniTemplateId);
        pageCount =
          miniOutputFormat === "thermal_roll"
            ? expandedRows.length
            : Math.ceil(expandedRows.length / (meta.a4Cols * meta.a4Rows));
      }
    }
    return {
      uniqueRows: mappedRows.length,
      totalLabels: expandedRows.length,
      pageCount,
      wasCapped,
    };
  }, [
    mappedRows,
    outputMode,
    presetId,
    thermalColsAcross,
    miniTemplateId,
    miniOutputFormat,
  ]);

  // Row 1 Live Preview across A4 MRP / Thermal Roll / Mini Tags modes
  useEffect(() => {
    if (!expanded || !previewCanvasRef.current || mappedRows.length === 0) return;
    let active = true;
    const first = mappedRows[0];
    const timer = window.setTimeout(() => {
      if (!active || !previewCanvasRef.current) return;
      const run =
        outputMode === "thermal_roll"
          ? renderCsvThermalPreviewCanvas(previewCanvasRef.current, first, {
              thermalPresetId,
              columnsAcross: thermalColsAcross,
              currency,
              showTitle: thermalShowTitle,
              showPrice: thermalShowPrice,
              showCutGuides,
              showCodeValue,
              formatMode,
            })
          : outputMode === "mini_tags"
            ? renderCsvMiniPreviewCanvas(previewCanvasRef.current, first, {
                miniTemplateId,
                miniOutputFormat,
                storeName,
                currency,
                showCutGuides,
                showHoleOrFold: miniShowFoldOrHole,
                showCodeValue,
                formatMode,
              })
            : renderCsvSamplePreviewCanvas(previewCanvasRef.current, first, {
                templateId,
                currency,
                storeName,
                includeTaxText,
                showCodeValue,
                formatMode,
              });

      run.catch(() => {
        // Keep previous preview on transient error
      });
    }, 80);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    expanded,
    mappedRows,
    outputMode,
    templateId,
    currency,
    storeName,
    includeTaxText,
    showCodeValue,
    formatMode,
    thermalPresetId,
    thermalColsAcross,
    thermalShowTitle,
    thermalShowPrice,
    showCutGuides,
    miniTemplateId,
    miniOutputFormat,
    miniShowFoldOrHole,
  ]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (isLegacyXlsFile(file)) {
      showToast("Legacy .xls is not supported. Please save as .xlsx or .csv.");
      return;
    }

    if (isExcelFile(file)) {
      try {
        const rows = await readExcelRows(file);
        if (rows.length === 0) {
          showToast("Excel sheet appears empty.");
          return;
        }
        setRawCsv(rowsToCsv(rows));
        showToast(`Loaded "${file.name}" (${rows.length} rows) from Excel!`);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Could not read Excel (.xlsx) file.";
        showToast(message);
      }
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("CSV file is too large (max 2 MB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setRawCsv(content);
      showToast(`Loaded "${file.name}" into CSV Batch builder!`);
    };
    reader.onerror = () => {
      showToast("Could not read CSV file. Please try again.");
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const content = outputMode === "a4_mrp" ? SAMPLE_MRP_CSV : SAMPLE_SPECIALTY_CSV;
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      outputMode === "a4_mrp"
        ? "barcoder-sample-mrp-batch.csv"
        : "barcoder-sample-mini-thermal-batch.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded sample CSV template!");
  };

  const handleDownloadSampleXlsx = async () => {
    try {
      const content = outputMode === "a4_mrp" ? SAMPLE_MRP_CSV : SAMPLE_SPECIALTY_CSV;
      const parsed = parseCsvTable(content);
      if (parsed.headers.length === 0) return;
      const dataRows = parsed.rows.map((row) =>
        parsed.headers.map((header) => row[header] ?? "")
      );
      await exportRowsToXlsx({
        headers: parsed.headers,
        rows: dataRows,
        fileName:
          outputMode === "a4_mrp"
            ? "barcoder-sample-mrp-batch.xlsx"
            : "barcoder-sample-mini-thermal-batch.xlsx",
        sheetName: outputMode === "a4_mrp" ? "MRP Batch" : "Mini Tags",
      });
      showToast("Downloaded sample Excel (.xlsx) template!");
    } catch {
      showToast("Could not generate sample Excel (.xlsx) template.");
    }
  };

  const handleExportPdf = async () => {
    if (mappedRows.length === 0) {
      showToast("Upload or load a CSV with at least one barcode row first.");
      return;
    }
    setIsExporting(true);
    setProgress({ current: 0, total: printSummary.totalLabels });
    try {
      if (outputMode === "thermal_roll") {
        const result = await exportCsvThermalRollPdf({
          rows: mappedRows,
          thermalPresetId,
          columnsAcross: thermalColsAcross,
          currency,
          showTitle: thermalShowTitle,
          showPrice: thermalShowPrice,
          showCutGuides,
          showCodeValue,
          formatMode,
          onProgress: (current, total) => setProgress({ current, total }),
        });
        showToast(
          `Downloaded ${result.totalLabels} thermal roll labels (${result.rowPages} roll rows)!`
        );
      } else if (outputMode === "mini_tags") {
        const result = await exportCsvMiniTagsPdf({
          rows: mappedRows,
          miniTemplateId,
          miniOutputFormat,
          storeName,
          currency,
          showCutGuides,
          showHoleOrFold: miniShowFoldOrHole,
          showCodeValue,
          formatMode,
          onProgress: (current, total) => setProgress({ current, total }),
        });
        showToast(
          `Downloaded ${result.totalLabels} ${result.presetLabel} labels across ${result.pageCount} page(s)!`
        );
      } else {
        const result = await exportCsvMrpBookletPdf({
          rows: mappedRows,
          presetId,
          templateId,
          currency,
          storeName,
          includeTaxText,
          showCutGuides,
          showCodeValue,
          formatMode,
          onProgress: (current, total) => setProgress({ current, total }),
        });
        showToast(
          `Downloaded ${result.totalLabels} unique MRP stickers across ${result.pageCount} A4 page(s)!`
        );
      }
    } catch {
      showToast("Could not generate CSV batch PDF. Please check your CSV rows.");
    } finally {
      setIsExporting(false);
      setProgress(null);
    }
  };

  const inputClass = `w-full min-w-0 px-3 py-2 rounded-xl border text-xs outline-none transition-colors min-h-[44px] ${
    isDarkMode
      ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-300" : "text-slate-600"
  }`;

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border transition-colors ${
        isDarkMode
          ? "bg-slate-900/70 border-slate-700/80"
          : "bg-slate-50/90 border-slate-200"
      }`}
    >
      {!embeddedInTab && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-emerald-600/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            </span>
            <div className="min-w-0">
              <div
                className={`text-xs font-extrabold uppercase tracking-wider truncate ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                CSV → MRP, Thermal Roll &amp; Mini Tag Batch
              </div>
              <p
                className={`text-[11px] truncate ${
                  isDarkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                Export CSV rows into A4 MRP sheets, exact thermal roll PDFs, or Jewelry/Apparel/Rx tags
              </p>
            </div>
          </div>
          <span
            className={`p-1.5 rounded-lg shrink-0 ${
              isDarkMode ? "text-slate-300 bg-slate-800" : "text-slate-600 bg-slate-200/70"
            }`}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>
      )}

      {expanded && (
        <div
          className={`px-3.5 sm:px-4 pb-4 pt-3 space-y-4 ${
            !embeddedInTab
              ? isDarkMode
                ? "border-t border-slate-800"
                : "border-t border-slate-200"
              : ""
          }`}
        >
          {/* Output Mode Selector */}
          <div>
            <span className={labelClass}>Choose Batch Output Target</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setOutputMode("a4_mrp")}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                  outputMode === "a4_mrp"
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500"
                      : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">A4 Retail MRP</div>
                  <div
                    className={`text-[10px] truncate ${
                      outputMode === "a4_mrp"
                        ? "text-emerald-100"
                        : isDarkMode
                          ? "text-slate-400"
                          : "text-slate-500"
                    }`}
                  >
                    10-up to 40-up Sticker Booklet
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOutputMode("thermal_roll")}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                  outputMode === "thermal_roll"
                    ? "bg-teal-600 border-teal-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500"
                      : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                }`}
              >
                <Printer className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Thermal Roll PDF</div>
                  <div
                    className={`text-[10px] truncate ${
                      outputMode === "thermal_roll"
                        ? "text-teal-100"
                        : isDarkMode
                          ? "text-slate-400"
                          : "text-slate-500"
                    }`}
                  >
                    50×25, 40×30, 75×50 (1–2 Up)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOutputMode("mini_tags")}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                  outputMode === "mini_tags"
                    ? "bg-rose-600 border-rose-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500"
                      : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                }`}
              >
                <Gem className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Specialty Mini Tags</div>
                  <div
                    className={`text-[10px] truncate ${
                      outputMode === "mini_tags"
                        ? "text-rose-100"
                        : isDarkMode
                          ? "text-slate-400"
                          : "text-slate-500"
                    }`}
                  >
                    Jewelry 55×12, Apparel, Pharmacy
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Upload / Sample / Clear Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Upload CSV / Excel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const sample = outputMode === "a4_mrp" ? SAMPLE_MRP_CSV : SAMPLE_SPECIALTY_CSV;
                setRawCsv(sample);
                showToast(
                  outputMode === "a4_mrp"
                    ? "Loaded 4 sample retail & pharmacy products!"
                    : "Loaded sample Jewelry, Apparel & Pharmacy CSV rows!"
                );
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-500 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Sample</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSampleXlsx}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-700/70 text-emerald-300"
                  : "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700"
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template .xlsx</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200"
                  : "bg-white hover:bg-slate-100 border-slate-300 text-slate-700"
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template CSV</span>
            </button>
            {mappedRows.length > 0 && (
              <button
                type="button"
                onClick={handleSaveTemplate}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-500 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save Template</span>
              </button>
            )}
            {rawCsv && (
              <button
                type="button"
                onClick={() => setRawCsv("")}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ml-auto ${
                  isDarkMode
                    ? "text-rose-400 hover:bg-rose-500/15"
                    : "text-rose-600 hover:bg-rose-50"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {savedTemplates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider mr-1 ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Saved:
              </span>
              {savedTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className={`inline-flex items-center rounded-lg border text-[11px] font-bold overflow-hidden ${
                    isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-200"
                      : "bg-white border-slate-300 text-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadTemplate(tpl)}
                    className="px-2.5 py-1.5 min-h-[34px] hover:bg-blue-600/10 cursor-pointer transition-colors"
                  >
                    {tpl.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTemplate(tpl.id)}
                    aria-label={`Delete ${tpl.label}`}
                    className={`px-1.5 py-1.5 min-h-[34px] border-l cursor-pointer transition-colors ${
                      isDarkMode
                        ? "border-slate-800 text-slate-400 hover:text-rose-400"
                        : "border-slate-200 text-slate-400 hover:text-rose-600"
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Paste CSV Textarea */}
          <div>
            <label htmlFor="csv-mrp-textarea" className={labelClass}>
              Or Paste CSV Rows (First Row = Headers)
            </label>
            <textarea
              id="csv-mrp-textarea"
              rows={4}
              value={rawCsv}
              onChange={(e) => setRawCsv(e.target.value)}
              placeholder="barcode,product,mrp,net_wt,batch,mfg,exp,copies&#10;GOLD-916-425,22K Gold Ring,28500,22K 916,Net 4.25g,01/2026,HUID A9K42P,2"
              className={`w-full min-w-0 px-3 py-2.5 rounded-xl border font-mono text-[11px] outline-none resize-y ${
                isDarkMode
                  ? "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500"
                  : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              }`}
            />
          </div>

          {/* Column Mapper */}
          {parsedTable.headers.length > 0 && (
            <div
              className={`p-3 rounded-xl border space-y-2.5 ${
                isDarkMode
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    isDarkMode ? "text-slate-200" : "text-slate-800"
                  }`}
                >
                  Auto-Mapped Columns
                </span>
                <span className="text-[11px] font-bold text-emerald-500">
                  {printSummary.uniqueRows} items • {printSummary.totalLabels} labels •{" "}
                  {printSummary.pageCount}{" "}
                  {outputMode === "thermal_roll" ||
                  (outputMode === "mini_tags" && miniOutputFormat === "thermal_roll")
                    ? "roll row(s)"
                    : "A4 page(s)"}
                  {printSummary.wasCapped ? ` (capped at ${MAX_TOTAL_LABELS})` : ""}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MAPPING_FIELDS.map((field) => (
                  <div key={field.key} className="min-w-0">
                    <label
                      htmlFor={`csv-map-${field.key}`}
                      className={`block text-[10px] font-bold mb-0.5 truncate ${
                        isDarkMode ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    <select
                      id={`csv-map-${field.key}`}
                      value={mapping[field.key]}
                      onChange={(e) =>
                        setMapping((prev) => ({
                          ...prev,
                          [field.key]: Number(e.target.value),
                        }))
                      }
                      className={`w-full min-w-0 px-2 py-1.5 rounded-lg border text-[11px] min-h-[38px] outline-none ${
                        isDarkMode
                          ? "bg-slate-900 border-slate-700 text-slate-100"
                          : "bg-slate-50 border-slate-300 text-slate-800"
                      }`}
                    >
                      <option value={-1}>— Skip —</option>
                      {parsedTable.headers.map((header, idx) => (
                        <option key={`${header}-${idx}`} value={idx}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Print Layout Settings + First-Row Sticker Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-3 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="csv-store-name" className={labelClass}>
                    Store Name (All Labels)
                  </label>
                  <input
                    id="csv-store-name"
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Auto-filled from Shop Brand Kit"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="csv-barcode-fmt" className={labelClass}>
                    Barcode Format
                  </label>
                  <select
                    id="csv-barcode-fmt"
                    value={formatMode}
                    onChange={(e) => setFormatMode(e.target.value as CsvBarcodeFormatMode)}
                    className={inputClass}
                  >
                    <option value="AUTO">Auto-Detect (EAN / UPC / QR / C128)</option>
                    <option value="CODE128">Force Code 128</option>
                    <option value="EAN13">Force EAN-13 (fallback C128)</option>
                    <option value="UPCA">Force UPC-A (fallback C128)</option>
                    <option value="QR">Force QR Code</option>
                  </select>
                </div>
              </div>

              {outputMode === "a4_mrp" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="csv-template" className={labelClass}>
                      Sticker Template
                    </label>
                    <select
                      id="csv-template"
                      value={templateId}
                      onChange={(e) =>
                        setTemplateId(e.target.value as RetailStickerTemplateId)
                      }
                      className={inputClass}
                    >
                      {RETAIL_STICKER_TEMPLATES.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-grid-preset" className={labelClass}>
                      A4 Sheet Grid
                    </label>
                    <select
                      id="csv-grid-preset"
                      value={presetId}
                      onChange={(e) => setPresetId(e.target.value as BulkA4GridPresetId)}
                      className={inputClass}
                    >
                      {BULK_A4_GRID_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-currency" className={labelClass}>
                      Currency
                    </label>
                    <select
                      id="csv-currency"
                      value={currency}
                      onChange={(e) =>
                        setCurrency(e.target.value as RetailStickerCurrency)
                      }
                      className={inputClass}
                    >
                      {RETAIL_CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {outputMode === "thermal_roll" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="csv-thermal-size" className={labelClass}>
                      Thermal Roll Label Size
                    </label>
                    <select
                      id="csv-thermal-size"
                      value={thermalPresetId}
                      onChange={(e) =>
                        setThermalPresetId(
                          e.target.value as Exclude<ThermalRollPresetId, "custom">
                        )
                      }
                      className={inputClass}
                    >
                      {THERMAL_ROLL_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label} ({p.sublabel})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-thermal-cols" className={labelClass}>
                      Labels Across Roll
                    </label>
                    <select
                      id="csv-thermal-cols"
                      value={thermalColsAcross}
                      onChange={(e) =>
                        setThermalColsAcross(Number(e.target.value) === 2 ? 2 : 1)
                      }
                      className={inputClass}
                    >
                      <option value={1}>1-Across (Single Roll)</option>
                      <option value={2}>2-Across (Twin Ups)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-thermal-currency" className={labelClass}>
                      Currency Prefix
                    </label>
                    <select
                      id="csv-thermal-currency"
                      value={currency}
                      onChange={(e) =>
                        setCurrency(e.target.value as RetailStickerCurrency)
                      }
                      className={inputClass}
                    >
                      {RETAIL_CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {outputMode === "mini_tags" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="csv-mini-template" className={labelClass}>
                      Mini Tag Preset
                    </label>
                    <select
                      id="csv-mini-template"
                      value={miniTemplateId}
                      onChange={(e) =>
                        setMiniTemplateId(e.target.value as SpecialtyMiniTemplateId)
                      }
                      className={inputClass}
                    >
                      {SPECIALTY_MINI_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label} ({p.widthMm}×{p.heightMm}mm)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-mini-format" className={labelClass}>
                      PDF Output Format
                    </label>
                    <select
                      id="csv-mini-format"
                      value={miniOutputFormat}
                      onChange={(e) =>
                        setMiniOutputFormat(e.target.value as CsvMiniOutputFormat)
                      }
                      className={inputClass}
                    >
                      <option value="a4_sheet">A4 Sticker Sheet (Multi-Up)</option>
                      <option value="thermal_roll">Exact Thermal Roll PDF</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="csv-mini-currency" className={labelClass}>
                      Currency Prefix
                    </label>
                    <select
                      id="csv-mini-currency"
                      value={currency}
                      onChange={(e) =>
                        setCurrency(e.target.value as RetailStickerCurrency)
                      }
                      className={inputClass}
                    >
                      {RETAIL_CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                {outputMode === "a4_mrp" && (
                  <label
                    className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                      isDarkMode ? "text-slate-300" : "text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={includeTaxText}
                      onChange={(e) => setIncludeTaxText(e.target.checked)}
                      className="w-4 h-4 rounded accent-blue-600"
                    />
                    <span>Incl. of all taxes</span>
                  </label>
                )}

                {outputMode === "thermal_roll" && (
                  <>
                    <label
                      className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={thermalShowTitle}
                        onChange={(e) => setThermalShowTitle(e.target.checked)}
                        className="w-4 h-4 rounded accent-blue-600"
                      />
                      <span>Print Item Title</span>
                    </label>
                    <label
                      className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={thermalShowPrice}
                        onChange={(e) => setThermalShowPrice(e.target.checked)}
                        className="w-4 h-4 rounded accent-blue-600"
                      />
                      <span>Print MRP / Price</span>
                    </label>
                  </>
                )}

                {outputMode === "mini_tags" && (
                  <label
                    className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                      isDarkMode ? "text-slate-300" : "text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={miniShowFoldOrHole}
                      onChange={(e) => setMiniShowFoldOrHole(e.target.checked)}
                      className="w-4 h-4 rounded accent-blue-600"
                    />
                    <span>
                      {miniTemplateId === "jewelry_tag"
                        ? "Center Fold Guide"
                        : miniTemplateId === "apparel_hangtag"
                          ? "Punch Hole Guide"
                          : "Rx Header Bar"}
                    </span>
                  </label>
                )}

                <label
                  className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                    isDarkMode ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={showCodeValue}
                    onChange={(e) => setShowCodeValue(e.target.checked)}
                    className="w-4 h-4 rounded accent-blue-600"
                  />
                  <span>Show code digits</span>
                </label>
                <label
                  className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                    isDarkMode ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={showCutGuides}
                    onChange={(e) => setShowCutGuides(e.target.checked)}
                    className="w-4 h-4 rounded accent-blue-600"
                  />
                  <span>Cut border guides</span>
                </label>
              </div>
            </div>

            {/* Right Live Sample Preview + Download */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3 min-w-0">
              {mappedRows.length > 0 ? (
                <div
                  className={`w-full max-w-[300px] rounded-xl p-2 border shadow-sm ${
                    isDarkMode
                      ? "bg-slate-950 border-slate-700"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider text-center mb-1.5 ${
                      isDarkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Row 1 Live Preview (
                    {outputMode === "thermal_roll"
                      ? `${thermalPresetId} mm`
                      : outputMode === "mini_tags"
                        ? getMiniPresetMeta(miniTemplateId).label
                        : "Retail MRP"}
                    )
                  </p>
                  <canvas
                    ref={previewCanvasRef}
                    className="w-full h-auto rounded-md block"
                    aria-label="Preview of first unique CSV batch row"
                  />
                </div>
              ) : (
                <div
                  className={`w-full max-w-[300px] min-h-[140px] rounded-xl border border-dashed flex items-center justify-center p-4 text-center text-xs ${
                    isDarkMode
                      ? "border-slate-700 text-slate-400 bg-slate-950/40"
                      : "border-slate-300 text-slate-500 bg-white"
                  }`}
                >
                  Upload a CSV or click <strong>Load Sample</strong> to preview labels
                </div>
              )}

              <button
                type="button"
                disabled={isExporting || mappedRows.length === 0}
                onClick={handleExportPdf}
                className={`w-full max-w-[300px] min-h-[44px] px-4 py-2.5 rounded-xl disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  outputMode === "thermal_roll"
                    ? "bg-teal-600 hover:bg-teal-500"
                    : outputMode === "mini_tags"
                      ? "bg-rose-600 hover:bg-rose-500"
                      : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {outputMode === "thermal_roll" ? (
                  <Printer className="w-4 h-4 shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {isExporting && progress
                    ? `Building ${progress.current}/${progress.total}...`
                    : outputMode === "thermal_roll"
                      ? `Download Thermal Roll PDF (${printSummary.totalLabels})`
                      : outputMode === "mini_tags"
                        ? `Download Mini Tags PDF (${printSummary.totalLabels})`
                        : `Download A4 MRP PDF (${printSummary.totalLabels})`}
                </span>
              </button>
            </div>
          </div>

          {/* First 5 Mapped Rows Summary Table */}
          {mappedRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-700/50">
              <table className="w-full text-left text-[11px]">
                <thead
                  className={`uppercase text-[10px] tracking-wider ${
                    isDarkMode
                      ? "bg-slate-950 text-slate-400"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <tr>
                    <th className="px-2.5 py-2">Barcode</th>
                    <th className="px-2.5 py-2">Item Title</th>
                    <th className="px-2.5 py-2">Price / MRP</th>
                    <th className="px-2.5 py-2">Wt / Size / Dose</th>
                    <th className="px-2.5 py-2">EXP / HUID / Care</th>
                    <th className="px-2.5 py-2 text-right">Qty</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y font-mono ${
                    isDarkMode
                      ? "divide-slate-800 bg-slate-900/60 text-slate-200"
                      : "divide-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {mappedRows.slice(0, 5).map((r) => (
                    <tr key={`${r.rowIndex}-${r.code}`}>
                      <td className="px-2.5 py-1.5 whitespace-nowrap">{r.code}</td>
                      <td className="px-2.5 py-1.5 font-sans max-w-[180px] truncate">
                        {r.productTitle || "—"}
                      </td>
                      <td className="px-2.5 py-1.5 whitespace-nowrap">{r.mrp || "—"}</td>
                      <td className="px-2.5 py-1.5 whitespace-nowrap">{r.skuNote || "—"}</td>
                      <td className="px-2.5 py-1.5 whitespace-nowrap">{r.expiryDate || "—"}</td>
                      <td className="px-2.5 py-1.5 text-right whitespace-nowrap">{r.copies}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {mappedRows.length > 5 && (
                <div
                  className={`px-2.5 py-1.5 text-[10px] font-medium ${
                    isDarkMode ? "bg-slate-950/70 text-slate-400" : "bg-slate-50 text-slate-500"
                  }`}
                >
                  Showing first 5 of {mappedRows.length} unique rows. All rows will be exported to PDF.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
