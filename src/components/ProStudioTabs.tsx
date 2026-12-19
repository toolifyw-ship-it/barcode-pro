import React, { useEffect, useRef, useState } from "react";
import {
  FileSpreadsheet,
  Gem,
  Printer,
  QrCode,
  ScanLine,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { RetailStickerBuilder } from "./RetailStickerBuilder";
import { QrStandeeBuilder } from "./QrStandeeBuilder";
import { CsvMrpBatchDrawer } from "./CsvMrpBatchDrawer";
import { ShippingLabelDrawer } from "./ShippingLabelDrawer";
import { ThermalRollLabelDrawer } from "./ThermalRollLabelDrawer";
import { ScanVerifierTab } from "./ScanVerifierTab";
import { SpecialtyMiniLabelsTab } from "./SpecialtyMiniLabelsTab";
import { ShopBrandKitBar } from "./ShopBrandKitBar";
import type { RetailStickerConfig } from "../lib/retailSticker";
import type { ShopBrandKit } from "../lib/shopBrandKit";

export type ProStudioTabId =
  | "scan-verify"
  | "thermal-roll"
  | "mini-tags"
  | "retail"
  | "standee"
  | "csv-mrp"
  | "shipping";

interface ProStudioTabsProps {
  isDarkMode: boolean;
  retailSticker: RetailStickerConfig;
  onChangeRetailSticker: (next: RetailStickerConfig) => void;
  barcodeCanvas: HTMLCanvasElement | null;
  getBarcodeSvgMarkup: () => Promise<string>;
  currentType: string;
  codeValue: string;
  displayValue: boolean;
  foregroundColor: string;
  backgroundColor: string;
  customLabelTag: string;
  onOpenA4Preview: () => void;
  onApplyQrPayload: (payload: string) => void;
  onSyncTrackingCode: (awb: string) => void;
  onApplyDecodedCode?: (decodedText: string, format: string) => void;
  showToast: (msg: string) => void;
}

const TAB_ITEMS: Array<{
  id: ProStudioTabId;
  label: string;
  shortDesc: string;
  activeBg: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: "scan-verify",
    label: "Scan Verify",
    shortDesc: "Live optical decode test, 650nm red-laser & ink-bleed simulator, photo check",
    activeBg: "bg-cyan-600 text-white border-cyan-600",
    icon: ScanLine,
  },
  {
    id: "thermal-roll",
    label: "Thermal Roll",
    shortDesc: "50×25, 40×30, 75×50, Custom mm/in PDF & ZPL/TSPL",
    activeBg: "bg-teal-600 text-white border-teal-600",
    icon: Printer,
  },
  {
    id: "mini-tags",
    label: "Mini Tags",
    shortDesc: "Jewelry 55×12mm flag, Apparel 40×70mm hang tag & Pharmacy 38×25mm vial",
    activeBg: "bg-rose-600 text-white border-rose-600",
    icon: Gem,
  },
  {
    id: "retail",
    label: "Retail MRP",
    shortDesc: "Product Title, MRP, Tax, Batch & Expiry A4 Stickers",
    activeBg: "bg-emerald-600 text-white border-emerald-600",
    icon: Tag,
  },
  {
    id: "standee",
    label: "QR Standee",
    shortDesc: "UPI Counter, Guest Wi-Fi & WhatsApp Table Tent PDF",
    activeBg: "bg-blue-600 text-white border-blue-600",
    icon: QrCode,
  },
  {
    id: "csv-mrp",
    label: "CSV Batch",
    shortDesc: "CSV rows → A4 MRP booklets, Thermal Roll PDFs & Mini Tags (Jewelry/Apparel/Rx)",
    activeBg: "bg-indigo-600 text-white border-indigo-600",
    icon: FileSpreadsheet,
  },
  {
    id: "shipping",
    label: "4×6 Shipping",
    shortDesc: "COD/Prepaid, From/To address, AWB barcode & ZPL",
    activeBg: "bg-amber-600 text-white border-amber-600",
    icon: Truck,
  },
];

function resolveDrawerParam(value: string | null): ProStudioTabId | null {
  if (!value) return null;
  if (value === "verify" || value === "scan-verify" || value === "verifier") return "scan-verify";
  if (value === "thermal-roll" || value === "roll") return "thermal-roll";
  if (
    value === "mini-tags" ||
    value === "mini" ||
    value === "jewelry" ||
    value === "apparel" ||
    value === "pharmacy"
  ) {
    return "mini-tags";
  }
  if (value === "retail" || value === "sticker") return "retail";
  if (value === "standee") return "standee";
  if (
    value === "csv-mrp" ||
    value === "csv-batch" ||
    value === "csv-thermal" ||
    value === "csv-mini" ||
    value === "csv"
  ) {
    return "csv-mrp";
  }
  if (value === "shipping" || value === "4x6") return "shipping";
  return null;
}

export const ProStudioTabs: React.FC<ProStudioTabsProps> = ({
  isDarkMode,
  retailSticker,
  onChangeRetailSticker,
  barcodeCanvas,
  getBarcodeSvgMarkup,
  currentType,
  codeValue,
  displayValue,
  foregroundColor,
  backgroundColor,
  customLabelTag,
  onOpenA4Preview,
  onApplyQrPayload,
  onSyncTrackingCode,
  onApplyDecodedCode,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<ProStudioTabId | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return resolveDrawerParam(params.get("drawer"));
    } catch {
      return null;
    }
  });

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Listen for URL deep-links (?drawer=thermal-roll|standee|csv-mrp|shipping|retail)
  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const match = resolveDrawerParam(params.get("drawer"));
        if (!match) return;
        setActiveTab(match);
        window.setTimeout(() => {
          containerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 140);
      } catch {
        // Ignore malformed URL query
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  // Automatically open Retail tab when Sticker Mode gets enabled externally
  useEffect(() => {
    if (retailSticker.enabled) {
      setActiveTab((prev) => prev || "retail");
    }
  }, [retailSticker.enabled]);

  const activeMeta = activeTab ? TAB_ITEMS.find((t) => t.id === activeTab) || null : null;

  const handleApplyBrandKitToRetail = (kit: ShopBrandKit) => {
    onChangeRetailSticker({
      ...retailSticker,
      ...(kit.shopName ? { storeName: kit.shopName } : {}),
      currency: kit.currency,
      includeTaxText: kit.includeTaxText,
    });
  };

  return (
    <section
      ref={containerRef}
      aria-label="Pro Label and Standee Studio Tools"
      className={`rounded-2xl border p-2.5 sm:p-3 transition-colors min-w-0 max-w-full ${
        isDarkMode
          ? "bg-slate-900/65 border-slate-800"
          : "bg-slate-50/90 border-slate-200"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-0.5">
        <span
          className={`text-[10px] font-black uppercase tracking-widest ${
            isDarkMode ? "text-slate-300" : "text-slate-700"
          }`}
        >
          Pro Label &amp; Print Builders
        </span>
        <div className="flex items-center gap-1.5 ml-auto">
          {activeTab && (
            <button
              type="button"
              onClick={() => setActiveTab(null)}
              className={`min-h-[32px] px-2.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                isDarkMode
                  ? "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                  : "bg-white border-slate-300 text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Collapse active builder panel"
            >
              <X className="w-3 h-3" />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Shop Brand Kit bar */}
      <div className="mb-2.5">
        <ShopBrandKitBar
          isDarkMode={isDarkMode}
          onApplyToRetailSticker={handleApplyBrandKitToRetail}
          showToast={showToast}
        />
      </div>

      {/* Compact single-row scrollable tab strip on mobile, clean wrap on larger viewports */}
      <div
        role="tablist"
        aria-label="Choose a print builder tool"
        className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5"
      >
        {TAB_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab((prev) => (prev === item.id ? null : item.id))}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                isActive
                  ? `${item.activeBg} shadow-sm`
                  : isDarkMode
                    ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-slate-500"
                    : "bg-white border-slate-300 text-slate-800 hover:bg-slate-100 hover:border-slate-400"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
              {item.id === "retail" && retailSticker.enabled && !isActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tool Panel */}
      {activeMeta && (
        <div className="mt-3 space-y-2 animate-fade-in min-w-0">
          <p
            className={`text-[11px] px-1 leading-snug ${
              isDarkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            {activeMeta.shortDesc}
          </p>

          {activeTab === "scan-verify" && (
            <ScanVerifierTab
              isDarkMode={isDarkMode}
              barcodeCanvas={barcodeCanvas}
              codeValue={codeValue}
              currentType={currentType}
              foregroundColor={foregroundColor}
              backgroundColor={backgroundColor}
              onApplyDecodedCode={onApplyDecodedCode}
              showToast={showToast}
            />
          )}

          {activeTab === "thermal-roll" && (
            <ThermalRollLabelDrawer
              embeddedInTab
              isDarkMode={isDarkMode}
              barcodeCanvas={barcodeCanvas}
              codeValue={codeValue}
              currentType={currentType}
              foregroundColor={foregroundColor}
              backgroundColor={backgroundColor}
              customLabelTag={customLabelTag}
              showToast={showToast}
            />
          )}

          {activeTab === "mini-tags" && (
            <SpecialtyMiniLabelsTab
              isDarkMode={isDarkMode}
              barcodeCanvas={barcodeCanvas}
              codeValue={codeValue}
              currentType={currentType}
              showToast={showToast}
            />
          )}

          {activeTab === "retail" && (
            <RetailStickerBuilder
              embeddedInTab
              isDarkMode={isDarkMode}
              config={retailSticker}
              onChange={onChangeRetailSticker}
              barcodeCanvas={barcodeCanvas}
              getBarcodeSvgMarkup={getBarcodeSvgMarkup}
              currentType={currentType}
              codeValue={codeValue}
              displayValue={displayValue}
              foregroundColor={foregroundColor}
              backgroundColor={backgroundColor}
              onOpenA4Preview={onOpenA4Preview}
              showToast={showToast}
            />
          )}

          {activeTab === "standee" && (
            <QrStandeeBuilder
              embeddedInTab
              isDarkMode={isDarkMode}
              currentInput={codeValue}
              onApplyPayload={onApplyQrPayload}
              showToast={showToast}
            />
          )}

          {activeTab === "csv-mrp" && (
            <CsvMrpBatchDrawer
              embeddedInTab
              isDarkMode={isDarkMode}
              defaultStoreName={retailSticker.storeName}
              defaultTemplateId={retailSticker.templateId}
              defaultCurrency={retailSticker.currency}
              showToast={showToast}
            />
          )}

          {activeTab === "shipping" && (
            <ShippingLabelDrawer
              embeddedInTab
              isDarkMode={isDarkMode}
              onSyncTrackingCode={onSyncTrackingCode}
              showToast={showToast}
            />
          )}
        </div>
      )}
    </section>
  );
};
