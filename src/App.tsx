import React, { useState, useEffect, useRef } from "react";
import { 
  getJsBarcode, 
  getQRCode, 
  getBwipJs, 
  getJsPDF, 
  getJSZip, 
  renderQRCode, 
  renderBwipJs, 
  renderJsBarcode,
  renderQRCodeSVG,
  renderBwipJsSVG,
  renderJsBarcodeSVG,
  appendVectorTagToSvg
} from "./lib/dynamicEngines";
import { formatInrPrice } from "./lib/siteConfig";
import {
  clearOwnerFailAttempts,
  getOwnerFailAttempts,
  getOwnerLockoutRemainingSeconds,
  isOwnerSessionActive,
  lockOwnerSession,
  recordOwnerFailAttempt,
  subscribeOwnerSession,
  verifyOwnerCredentials,
} from "./lib/ownerAuth";
import { getBaseUrl, getDynamicUrl } from "./lib/urlHelper";
import { recordBarcodeGeneration, recordBulkExport, recordCameraScan, trackAppEvent } from "./lib/analytics";
import { 
  getISTTimestamp, 
  isISTMidnightResetNeeded, 
  getDeviceId, 
  checkRateLimit, 
  quarantineInput, 
  safeSetItem, 
  safeSoftDelete, 
  createSafetyBackup, 
  restoreFromLatestBackup, 
  requestOwnerPermission, 
  getDPDPAct2023ComplianceText 
} from "./lib/safetyBackup";
import { sanitizeBarcodeInput, sanitizeBulkInput, escapeHtml, sanitizeStaticHtml } from "./lib/sanitizer";
import { PWADownloadBanner } from "./components/PWAInstallButton";
import { SmartPayloadTemplates } from "./components/SmartPayloadTemplates";
import { INDIAN_LANG_FOOTER_LINKS, isMultilingualOrUseCasePath } from "./lib/useCasePaths";
import type { ClipboardCopyEvent } from "./components/ClipboardCopyBadge";
import type { BulkA4GridPresetId } from "./lib/bulkExporters";
import { ScannabilityCheckerCard } from "./components/ScannabilityCheckerCard";
import { RecentBarcodesStrip } from "./components/RecentBarcodesStrip";
import {
  DEFAULT_RETAIL_STICKER_CONFIG,
  decodeRetailStickerQueryParams,
  encodeRetailStickerQueryParams,
  formatRetailMrp,
  hasRetailStickerData,
  sanitizeRetailStickerConfig,
  type RetailStickerConfig,
} from "./lib/retailSticker";
import type { ReferralState } from "./components/ReferralModal";
import type { SavedBarcodeProject, ProjectCategory } from "./components/ProjectsDashboard";
import {
  changeVaultPassword,
  clearEncryptedVault,
  disableVaultEncryption,
  enableAndEncryptVault,
  isSubtleCryptoAvailable,
  LEGACY_PLAINTEXT_STORAGE_KEY,
  readEncryptedVaultEnvelope,
  saveProjectsWithSession,
  unlockEncryptedVault,
  type VaultCryptoSession,
} from "./lib/vaultCrypto";

import { lazyWithRetry } from "./lib/lazyWithRetry";

// Lazy-loaded components for optimal Core Web Vitals & lightweight mobile bundle (with automatic dynamic-import retry recovery)
const CookieConsentBanner = lazyWithRetry(() => import("./components/CookieConsentBanner").then(m => ({ default: m.CookieConsentBanner })));
const ScriptLoader = lazyWithRetry(() => import("./components/ScriptLoader").then(m => ({ default: m.ScriptLoader })));
const SEOHead = lazyWithRetry(() => import("./components/SEOHead").then(m => ({ default: m.SEOHead })));
const OfflineReadyIndicator = lazyWithRetry(() => import("./components/PWAInstallButton").then(m => ({ default: m.OfflineReadyIndicator })));
const ClipboardCopyBadge = lazyWithRetry(() => import("./components/ClipboardCopyBadge").then(m => ({ default: m.ClipboardCopyBadge })));
const AdsterraRectangle300x250 = lazyWithRetry(() => import("./components/AdsterraBanners").then(m => ({ default: m.AdsterraRectangle300x250 })));
const AdsterraResponsiveBanner = lazyWithRetry(() => import("./components/AdsterraBanners").then(m => ({ default: m.AdsterraResponsiveBanner })));
const AdsterraNativeBanner = lazyWithRetry(() => import("./components/AdsterraBanners").then(m => ({ default: m.AdsterraNativeBanner })));
const AdsterraSideRail = lazyWithRetry(() => import("./components/AdsterraBanners").then(m => ({ default: m.AdsterraSideRail })));
const AdsterraMobileStickyBar = lazyWithRetry(() => import("./components/AdsterraBanners").then(m => ({ default: m.AdsterraMobileStickyBar })));
const EducationalGuide = lazyWithRetry(() => import("./components/EducationalGuide").then(m => ({ default: m.EducationalGuide })));
const StaticPages = lazyWithRetry(() => import("./components/StaticPages").then(m => ({ default: m.StaticPages })));
const BlogSystem = lazyWithRetry(() => import("./components/BlogSystem").then(m => ({ default: m.BlogSystem })));
const OwnerDashboard = lazyWithRetry(() => import("./components/OwnerDashboard").then(m => ({ default: m.OwnerDashboard })));
const ClaudeAgentsSuite = lazyWithRetry(() => import("./components/ClaudeAgentsSuite").then(m => ({ default: m.ClaudeAgentsSuite })));
const SeoGrowthHub2026 = lazyWithRetry(() => import("./components/SeoGrowthHub2026").then(m => ({ default: m.SeoGrowthHub2026 })));
const PrintPreviewModal = lazyWithRetry(() => import("./components/PrintPreviewModal").then(m => ({ default: m.PrintPreviewModal })));
const ReferralModal = lazyWithRetry(() => import("./components/ReferralModal").then(m => ({ default: m.ReferralModal })));
const ProjectsDashboard = lazyWithRetry(() => import("./components/ProjectsDashboard").then(m => ({ default: m.ProjectsDashboard })));
const SymbologyAeoCard = lazyWithRetry(() => import("./components/SymbologyAeoCard").then(m => ({ default: m.SymbologyAeoCard })));
const StudioCommandPalette = lazyWithRetry(() => import("./components/StudioCommandPalette").then(m => ({ default: m.StudioCommandPalette })));
const ThermalPrinterBridgeModal = lazyWithRetry(() => import("./components/ThermalPrinterBridgeModal").then(m => ({ default: m.ThermalPrinterBridgeModal })));
const ProStudioTabs = lazyWithRetry(() => import("./components/ProStudioTabs").then(m => ({ default: m.ProStudioTabs })));
const Gs1SupplyChainBuilder = lazyWithRetry(() => import("./components/Gs1SupplyChainBuilder").then(m => ({ default: m.Gs1SupplyChainBuilder })));
const ThermalSequenceControls = lazyWithRetry(() => import("./components/ThermalSequenceControls").then(m => ({ default: m.ThermalSequenceControls })));
const DeveloperSdkDocs = lazyWithRetry(() => import("./components/DeveloperSdkDocs").then(m => ({ default: m.DeveloperSdkDocs })));
const IsoDataValidatorBox = lazyWithRetry(() => import("./components/IsoDataValidatorBox").then(m => ({ default: m.IsoDataValidatorBox })));
const MultilingualSeoHub = lazyWithRetry(() => import("./components/MultilingualSeoHub").then(m => ({ default: m.MultilingualSeoHub })));
const ScannerExcelAudit = lazyWithRetry(() => import("./components/ScannerExcelAudit").then(m => ({ default: m.ScannerExcelAudit })));
const WarehouseSkuGenerator = lazyWithRetry(() => import("./components/WarehouseSkuGenerator").then(m => ({ default: m.WarehouseSkuGenerator })));

const BULK_A4_GRID_PRESET_LIST: Array<{
  id: BulkA4GridPresetId;
  label: string;
  description: string;
}> = [
  { id: "24-up", label: "24-up (3x8)", description: "Standard A4 Sticker Sheet (63.5 x 33.9 mm)" },
  { id: "30-up", label: "30-up (3x10)", description: "Retail & Product Tag Sheet" },
  { id: "40-up", label: "40-up (4x10)", description: "Mini Inventory & Asset Stickers" },
  { id: "10-up", label: "10-up (2x5)", description: "Large Shipping & Carton Labels" },
];

interface BarcodeType {
  id: string;
  name: string;
}

// React responsive SPA-safe Google AdSense Unit (Nullified to avoid empty display blocks, automatic Google Auto Ads will still serve dynamically from the index.html setup)
function AdSenseUnit() {
  return null;
}

const BARCODE_TYPES: BarcodeType[] = [
  { id: "CODE128", name: "Code 128 (Standard - Retail & Shipping)" },
  { id: "CODE39", name: "Code 39 (Industrial & Military)" },
  { id: "CODE93", name: "Code 93 (High-Density Logistics)" },
  { id: "EAN13", name: "EAN-13 (International Retail Products)" },
  { id: "EAN8", name: "EAN-8 (Small Consumer Goods)" },
  { id: "UPC", name: "UPC-A (USA & Canada Retail)" },
  { id: "UPCE", name: "UPC-E (Compact Retail Goods)" },
  { id: "ITF", name: "ITF / Interleaved 2 of 5 (Shipping Cases)" },
  { id: "MSI", name: "MSI Plessey (Inventory & Bookshelves)" },
  { id: "PHARMACODE", name: "Pharmacode (Pharmaceutical Packaging)" },
  { id: "CODABAR", name: "Codabar (Libraries, Blood Banks, Airbills)" },
  { id: "GS1_128", name: "GS1-128 (Global Supply Chain Shipping)" },
  { id: "ISBN", name: "ISBN (Books & Published Media)" },
  { id: "POSTNET", name: "Postnet (Postal Mail Routing)" },
  { id: "QR", name: "QR Code (2D Marketing & URLs)" },
  { id: "PDF417", name: "PDF417 (2D Transport & ID Cards)" },
  { id: "DATAMATRIX", name: "DataMatrix (2D Micro Electronics & Medical)" },
  { id: "AZTEC", name: "Aztec Code (2D Airline & Transit Tickets)" }
];

const FORMAT_ROUTE_MAP: Record<string, string> = {
  CODE128: "/code128-generator",
  CODE39: "/code39-generator",
  CODE93: "/code93-generator",
  EAN13: "/ean13-generator",
  EAN8: "/ean8-generator",
  UPC: "/upca-generator",
  UPCE: "/upce-generator",
  ITF: "/itf-generator",
  MSI: "/msi-generator",
  PHARMACODE: "/pharmacode-generator",
  CODABAR: "/codabar-generator",
  GS1_128: "/gs1-barcode-generator",
  ISBN: "/isbn-generator",
  POSTNET: "/postnet-generator",
  QR: "/qr-code-generator",
  PDF417: "/pdf417-generator",
  DATAMATRIX: "/datamatrix-generator",
  AZTEC: "/aztec-generator",
};

const PATH_TO_FORMAT_MAP: Record<string, string> = {
  "/code128-generator": "CODE128",
  "/code39-generator": "CODE39",
  "/code93-generator": "CODE93",
  "/ean13-generator": "EAN13",
  "/ean8-generator": "EAN8",
  "/upca-generator": "UPC",
  "/upc-generator": "UPC",
  "/upce-generator": "UPCE",
  "/itf-generator": "ITF",
  "/msi-generator": "MSI",
  "/pharmacode-generator": "PHARMACODE",
  "/codabar-generator": "CODABAR",
  "/gs1-barcode-generator": "GS1_128",
  "/isbn-generator": "ISBN",
  "/postnet-generator": "POSTNET",
  "/qr-code-generator": "QR",
  "/pdf417-generator": "PDF417",
  "/datamatrix-generator": "DATAMATRIX",
  "/aztec-generator": "AZTEC",
};

const REAL_DATA: Record<string, { title: string; content: string }> = {
  about: { 
    title: "About Barcoder Pro", 
    content: "🚀 <strong>Barcoder Pro</strong> is a fast, privacy-focused free barcode generator.<br><br>📍 <strong>Headquarters:</strong> Berhampore, West Bengal, India<br>🌟 <strong>Mission:</strong> Empower global merchants and logistics teams with free, professional barcode tools<br>💼 <strong>Designed for:</strong> Retailers, manufacturers, e-commerce stores, and logistics professionals<br>🏆 <strong>Since:</strong> 2024 | <strong>Updated:</strong> 2026 Edition<br><br>We provide clean, local browser-based barcode generation at zero cost." 
  },
  privacy: { 
    title: "Privacy Policy", 
    content: "🔒 <strong>Your Data is 100% Safe</strong><br><br>✅ <strong>No Data Collection:</strong> We don't collect, store, or share any of your input data<br>✅ <strong>Local Processing:</strong> All barcode generation happens in your browser<br>✅ <strong>No Cookies Tracking:</strong> We don't use invasive tracking cookies<br>✅ <strong>No Login Required:</strong> No personal information needed to generate barcodes<br>✅ <strong>GDPR/CCPA/DPDP Compliant:</strong> Fully compliant with global data privacy regulations<br><br>We value your privacy above everything." 
  },
  terms: { 
    title: "Terms of Service", 
    content: "📄 <strong>Simple & Fair Terms</strong><br><br>✅ <strong>Free Commercial Use:</strong> Commercial & personal use allowed worldwide<br>✅ <strong>No Attribution Needed:</strong> Free for packaging, inventory, and retail<br>✅ <strong>Full Ownership:</strong> Generated barcode graphics belong to you<br>❌ <strong>No Reselling:</strong> Do not re-package or resell our core engine<br>⚠️ <strong>Verification:</strong> Perform a sample scan before batch label printing<br><br>By using this tool, you agree to these transparent terms." 
  },
  contact: { 
    title: "Contact Support", 
    content: "📍 <strong>Location:</strong> Berhampore, West Bengal, India<br>📚 <strong>Support Resources:</strong> Browse our Technical FAQ (/faq) and Engineering Blog (/blog) for GS1, thermal DPI, and barcode troubleshooting." 
  },
  reviews: { 
    title: "⭐ User Feedback", 
    content: "<div style=\"text-align:center;\"><div style=\"font-size:48px; color:#fbbf24;\">★★★★★</div><p style=\"font-size:20px; font-weight:bold; margin:5px 0;\">High Quality & Free</p><p style=\"font-size:12px;\">Designed for merchants and e-commerce stores globally</p><hr style=\"margin:12px 0; border-[#334155];\"><p style=\"font-size:11px;\">\"Excellent free tool for generating inventory barcodes!\" - John, Retailer</p><p style=\"font-size:11px; margin-top:8px;\">\"Works perfectly for creating FBA labels\" - Sarah, Amazon Seller</p><p style=\"font-size:11px; margin-top:8px;\">\"Super fast, offline-first barcode generator\" - Michael, Logistics Coord</p></div>"
  },
  editorial: {
    title: "Editorial Policy",
    content: "📑 <strong>Editorial Independence & Accuracy</strong><br><br>✅ <strong>Technical Rigor:</strong> All barcode technical specs follow GS1, ISO/IEC, and ANSI guidelines.<br>✅ <strong>Peer Reviewed:</strong> Guide content is reviewed by supply chain & optical scanner engineers.<br>✅ <strong>Unbiased:</strong> Zero paid promotions or sponsored barcode format recommendations."
  },
  cookies: {
    title: "Cookies Policy",
    content: "🍪 <strong>Cookie Transparency</strong><br><br>✅ <strong>Essential Cookies Only:</strong> Used solely to store local theme preferences and cookie consent status.<br>✅ <strong>No Invasive Tracking:</strong> Zero cross-site tracking cookies are stored.<br>✅ <strong>AdSense Compliance:</strong> Standard ad cookies are served by Google AdSense according to user consent choices."
  },
  disclaimer: {
    title: "Print Disclaimer",
    content: "⚠️ <strong>Printing & Scanning Verification</strong><br><br>✅ <strong>Sample Test Recommended:</strong> Always print a single test label and scan it with a physical laser scanner or phone app before mass-printing thousands of sticker rolls.<br>✅ <strong>Quiet Zones:</strong> Ensure sufficient white padding margin around barcode edges.<br>✅ <strong>Contrast:</strong> Maintain dark bars on light backgrounds for 100% scan accuracy."
  },
  pricing: {
    title: "Free Forever, Supported by Ads",
    content: `💳 <strong>Free Forever (${formatInrPrice(0)}) — Supported by Ads</strong><br><br>✅ <strong>All Studio Tools Free:</strong> Generate &amp; export PNG &amp; SVG barcodes, QR codes, bulk batches, and A4 sheets locally with zero signup.<br>📢 <strong>Ads-Only Model:</strong> Barcoder Pro is funded by privacy-conscious ads so we do not charge users or collect payments.<br>⏳ <strong>Paid Plans:</strong> Not offered right now (no paid subscriptions or GST billing active).`
  },
  blog: {
    title: "Barcode Blog & Knowledge Base",
    content: "📚 <strong>Comprehensive Technical Articles & Tutorials</strong><br><br>🔹 <strong>Code 128 vs EAN-13:</strong> Learn which barcode standard fits your retail product.<br>🔹 <strong>GS1 Barcode Compliance Guide:</strong> Official standards for international trade.<br>🔹 <strong>Best Practices for Printing Barcodes:</strong> DPI settings, paper types, and contrast guide for 100% scan accuracy."
  },
  author: {
    title: "Author & Lead Architect Profile",
    content: "👨‍💻 <strong>Developed by Sukanta Singha</strong><br><br>📍 <strong>Location:</strong> West Bengal, India<br>⚙️ <strong>Role:</strong> Lead Full-Stack Architect & Web Developer<br>🎯 <strong>Vision:</strong> Building hyper-fast, privacy-first web utilities accessible to everyone globally without mandatory registration or paywalls."
  },
  sitemap: {
    title: "HTML Sitemap & Navigation",
    content: "🗺️ <strong>Complete Website Map</strong><br><br>📍 <a href='/' style='color:#3b82f6; font-weight:bold;'>Home Barcode Generator</a><br>📍 <a href='/barcode-scanner' style='color:#3b82f6; font-weight:bold;'>Online Barcode Camera Scanner</a><br>📍 <a href='/bulk-barcode-generator' style='color:#3b82f6; font-weight:bold;'>Bulk Batch Barcode Creator</a><br>📍 <a href='/about-us' style='color:#3b82f6; font-weight:bold;'>About Us & Mission</a><br>📍 <a href='/privacy-policy' style='color:#3b82f6; font-weight:bold;'>Privacy & Data Security Policy</a>"
  }
};

// Modulo-10 Checksum Calculation Helpers for GS1 Standard Retail Barcodes (EAN-13, UPC-A, EAN-8)
export function calculateEan13Checksum(first12Digits: string): string {
  const digits = first12Digits.replace(/\D/g, "").slice(0, 12).padStart(12, "0");
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = parseInt(digits[i], 10);
    sum += i % 2 === 0 ? d * 1 : d * 3;
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits}${check}`;
}

export function calculateUpcAChecksum(first11Digits: string): string {
  const digits = first11Digits.replace(/\D/g, "").slice(0, 11).padStart(11, "0");
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    const d = parseInt(digits[i], 10);
    sum += i % 2 === 0 ? d * 3 : d * 1;
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits}${check}`;
}

export function calculateEan8Checksum(first7Digits: string): string {
  const digits = first7Digits.replace(/\D/g, "").slice(0, 7).padStart(7, "0");
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const d = parseInt(digits[i], 10);
    sum += i % 2 === 0 ? d * 3 : d * 1;
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits}${check}`;
}

export function parseRangeCodeString(code: string): { prefix: string; num: number; padding: number; suffix: string } {
  const match = code.match(/^(.*?)(\d+)(.*?)$/);
  if (match) {
    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const num = parseInt(numStr, 10);
    return {
      prefix,
      num: isNaN(num) ? 1 : num,
      padding: numStr.length,
      suffix
    };
  }
  return { prefix: code, num: 1, padding: 0, suffix: "" };
}

export function generateSequentialBarcodeList(
  prefix: string,
  startNum: number,
  count: number,
  step: number,
  padding: number,
  suffix: string,
  format: string
): string[] {
  const clampedCount = Math.min(Math.max(1, count), 300);
  const effectiveStep = Math.max(1, step || 1);
  const list: string[] = [];

  for (let i = 0; i < clampedCount; i++) {
    const num = startNum + i * effectiveStep;
    if (format === "EAN13") {
      const numStr = String(num);
      const cleanPrefix = prefix.replace(/\D/g, "");
      let raw12 = (cleanPrefix + numStr).slice(-12);
      if (raw12.length < 12) {
        raw12 = raw12.padStart(12, "0");
        if (raw12.startsWith("000")) {
          raw12 = "890" + raw12.slice(3);
        }
      }
      list.push(calculateEan13Checksum(raw12));
    } else if (format === "UPC") {
      const numStr = String(num);
      const cleanPrefix = prefix.replace(/\D/g, "");
      let raw11 = (cleanPrefix + numStr).slice(-11);
      if (raw11.length < 11) {
        raw11 = raw11.padStart(11, "0");
        if (raw11.startsWith("00")) {
          raw11 = "01" + raw11.slice(2);
        }
      }
      list.push(calculateUpcAChecksum(raw11));
    } else if (format === "EAN8") {
      const numStr = String(num);
      const cleanPrefix = prefix.replace(/\D/g, "");
      let raw7 = (cleanPrefix + numStr).slice(-7);
      if (raw7.length < 7) {
        raw7 = raw7.padStart(7, "0");
        if (raw7.startsWith("00")) {
          raw7 = "55" + raw7.slice(2);
        }
      }
      list.push(calculateEan8Checksum(raw7));
    } else if (format === "ISBN") {
      const numStr = String(num);
      const base9 = numStr.padStart(9, "0").slice(-9);
      list.push(calculateEan13Checksum(`978${base9}`));
    } else {
      const padded = padding > 0 ? String(num).padStart(padding, "0") : String(num);
      list.push(`${prefix}${padded}${suffix}`);
    }
  }

  return list;
}

interface BulkItemProps {
  key?: string;
  data: string;
  type: string;
  isDarkMode: boolean;
  onDownload: () => void;
  onOpenStudio?: () => void;
}

function getBcidForType(type: string): string {
  if (type === "DATAMATRIX") return "datamatrix";
  if (type === "AZTEC") return "azteccode";
  if (type === "UPC") return "upca";
  if (type === "UPCE") return "upce";
  if (type === "ITF") return "interleaved2of5";
  if (type === "GS1_128") return "gs1-128";
  if (type === "CODE93") return "code93";
  return type.toLowerCase();
}

function BulkItemCard({ data, type, isDarkMode, onDownload, onOpenStudio }: BulkItemProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState<boolean>(false);
  const [fallbackFormat, setFallbackFormat] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    if (!canvasRef.current) return;
    setError(false);
    setFallbackFormat(null);

    const render = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        if (type === "QR") {
          await renderQRCode(canvas, data, {
            width: 140,
            margin: 1,
            color: { dark: "#000000", light: "#ffffff" }
          });
        } else if (["PDF417", "DATAMATRIX", "AZTEC", "CODE93", "UPCE", "PHARMACODE", "CODABAR", "GS1_128", "ISBN", "POSTNET"].includes(type)) {
          const bcid = getBcidForType(type);
          try {
            await renderBwipJs(canvas, {
              bcid: bcid,
              text: data,
              scale: 2,
              includetext: true,
              textxalign: 'center',
              backgroundcolor: 'ffffff'
            });
          } catch {
            // Fallback to CODE128
            try {
              await renderJsBarcode(canvas, data, {
                format: "CODE128",
                lineColor: "#000000",
                width: 1.4,
                height: 50,
                displayValue: true,
                fontSize: 10,
                margin: 6,
                background: "#ffffff"
              });
              if (!isCancelled) setFallbackFormat("CODE128");
            } catch {
              if (!isCancelled) setError(true);
            }
          }
        } else {
          try {
            await renderJsBarcode(canvas, data, {
              format: type === "MSI" ? "MSI" : type,
              lineColor: "#000000",
              width: 1.4,
              height: 50,
              displayValue: true,
              fontSize: 10,
              margin: 6,
              background: "#ffffff"
            });
          } catch {
            try {
              await renderBwipJs(canvas, {
                bcid: getBcidForType(type),
                text: data,
                scale: 2,
                includetext: true,
                textxalign: 'center',
                backgroundcolor: 'ffffff'
              });
            } catch {
              try {
                await renderJsBarcode(canvas, data, {
                  format: "CODE128",
                  lineColor: "#000000",
                  width: 1.4,
                  height: 50,
                  displayValue: true,
                  fontSize: 10,
                  margin: 6,
                  background: "#ffffff"
                });
                if (!isCancelled) setFallbackFormat("CODE128");
              } catch {
                if (!isCancelled) setError(true);
              }
            }
          }
        }
      } catch {
        if (!isCancelled) setError(true);
      }
    };

    render();
    return () => { isCancelled = true; };
  }, [data, type]);

  return (
    <div className={`h-full min-w-0 max-w-full overflow-hidden p-3.5 sm:p-4 border rounded-2xl flex flex-col justify-between transition-all duration-200 ${
      isDarkMode ? "bg-slate-900/60 border-slate-800 hover:border-slate-700" : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
    }`}>
      <div className="w-full min-w-0">
        <div className="bg-white p-2.5 rounded-xl border border-slate-200/70 flex items-center justify-center h-[120px] w-full relative overflow-hidden">
          {error ? (
            <p className="text-[11px] text-rose-500 font-bold text-center px-2">Unsupported input</p>
          ) : (
            <canvas ref={canvasRef} className="max-w-full max-h-[100px] w-auto h-auto object-contain block mx-auto"></canvas>
          )}
          {fallbackFormat && (
            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-amber-400 text-slate-950 font-bold rounded text-[8px] uppercase tracking-wider shadow-xs">
              Auto CODE128
            </span>
          )}
        </div>
        <div className="mt-3 w-full min-w-0 flex items-center justify-between gap-2">
          <p className={`text-xs font-mono font-semibold truncate min-w-0 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`} title={data}>
            {data}
          </p>
          <span className="text-[9px] font-extrabold text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded uppercase shrink-0">
            {fallbackFormat ? `${type}→128` : type}
          </span>
        </div>
      </div>

      <div className="mt-auto pt-3 w-full flex items-center gap-2">
        <button 
          type="button"
          onClick={onDownload}
          className="flex-1 min-h-[38px] py-2 px-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5"
          aria-label={`Download ${data} PNG`}
        >
          <span>⬇</span>
          <span className="truncate">Download PNG</span>
        </button>
        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className={`min-h-[38px] w-9 shrink-0 rounded-xl border flex items-center justify-center text-xs font-bold cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-slate-950 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
            title="Open & customize in Single Studio"
            aria-label={`Customize ${data} in Studio`}
          >
            ↗
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Custom Hook to detect device viewport width and automatically adjust
 * defaults or return specific dimensions to prevent overflow of qr canvas on mobile viewports.
 */
function useQRScaleAndWidth() {
  const [viewportWidth, setViewportWidth] = useState<number>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth;
    }
    return 1024;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = viewportWidth < 640;
  const isXS = viewportWidth <= 480;

  return {
    viewportWidth,
    isMobile,
    isXS,
    recommendedDefaultScale: isXS ? 1.5 : isMobile ? 2.0 : 2.5,
    responsiveQrWidth: isXS ? 85 : isMobile ? 90 : 100
  };
}

export default function App() {
  const { isMobile, isXS, recommendedDefaultScale, responsiveQrWidth } = useQRScaleAndWidth();
  const [currentPath, setCurrentPath] = useState<string>(() => {
    try {
      return window.location.pathname;
    } catch {
      return "/";
    }
  });

  const navigate = (path: string) => {
    const cleanPathname = (path.split(/[?#]/)[0] || "/").trim() || "/";
    try {
      window.history.pushState({}, "", path);
      const queryIndex = path.indexOf("?");
      if (queryIndex !== -1) {
        const hashIndex = path.indexOf("#", queryIndex);
        const queryStr = hashIndex !== -1 ? path.slice(queryIndex + 1, hashIndex) : path.slice(queryIndex + 1);
        const params = new URLSearchParams(queryStr);
        const rawType = (params.get("type") || params.get("format") || "").trim().toUpperCase();
        const rawData = params.get("data") || params.get("code") || params.get("text");
        const rawFg = params.get("fg");
        const rawBg = params.get("bg");
        const rawTag = params.get("tag") ?? params.get("label");
        const normalizedType =
          rawType === "UPCA" ? "UPC" : rawType === "GS1-128" ? "GS1_128" : rawType;
        const validType = BARCODE_TYPES.some((t) => t.id === normalizedType)
          ? normalizedType
          : null;
        const activeFormat = validType || PATH_TO_FORMAT_MAP[cleanPathname] || currentType;
        if (validType) {
          setCurrentType(validType);
          setIsAutoDetectEnabled(false);
        }
        if (rawData && rawData.trim()) {
          const { sanitized } = sanitizeBarcodeInput(rawData.trim(), activeFormat);
          if (sanitized) setUserInput(sanitized);
        }
        if (rawFg && /^#?[0-9a-fA-F]{6}$/.test(rawFg.trim())) {
          setForegroundColor(`#${rawFg.trim().replace("#", "")}`);
        }
        if (rawBg && /^#?[0-9a-fA-F]{6}$/.test(rawBg.trim())) {
          setBackgroundColor(`#${rawBg.trim().replace("#", "")}`);
        }
        if (rawTag !== null) {
          setCustomLabelTag(rawTag.trim().slice(0, 64));
        }
        const decodedSticker = decodeRetailStickerQueryParams(params);
        if (decodedSticker) {
          setRetailSticker((prev) => sanitizeRetailStickerConfig({ ...prev, ...decodedSticker }));
        }
      }
      setCurrentPath(cleanPathname);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setCurrentPath(cleanPathname);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || "/");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Universal SPA route & query-parameter recovery from 404 handler
  useEffect(() => {
    try {
      const redirectPath = sessionStorage.getItem("spa_redirect_path");
      if (redirectPath) {
        sessionStorage.removeItem("spa_redirect_path");
        const cleanPathname = (redirectPath.split(/[?#]/)[0] || "/").trim() || "/";
        window.history.replaceState({}, "", redirectPath);
        setCurrentPath(cleanPathname);
      }
    } catch {}
  }, []);

  const STATIC_PAGES_LIST = [
    "/about-us", "/about",
    "/privacy-policy", "/privacy",
    "/terms-of-service", "/terms",
    "/contact-us", "/contact",
    "/editorial-policy",
    "/disclaimer",
    "/cookies-policy",
    "/refund-policy",
    "/author",
    "/sitemap",
    "/search",
    "/faq",
    "/feedback",
    "/reviews",
    "/pricing"
  ];

  const VALID_BLOG_PATHS = [
    "/blog",
    "/blog/",
    "/blog/what-is-code128",
    "/blog/what-is-ean13",
    "/blog/what-is-upc",
    "/blog/barcode-vs-qr-code",
    "/blog/gs1-guide",
    "/blog/ean13-vs-code128",
    "/blog/print-quality-dpi-guide",
    "/blog/barcode-scanner-app-guide",
  ];

  const isStaticPath = (p: string) => STATIC_PAGES_LIST.includes(p);
  const isBlogPath = (p: string) => VALID_BLOG_PATHS.includes(p);
  const isScannerPath = (p: string) => p === "/barcode-scanner";
  const isBulkPath = (p: string) => p === "/bulk-barcode-generator";
  const isProjectsPath = (p: string) => p === "/saved-projects" || p === "/favorites";
  const isHomeOrFormatPath = (p: string) => p === "/" || p === "/index.html" || Boolean(PATH_TO_FORMAT_MAP[p]);

  const getDefaultSeedForFormat = (typeId: string): string => {
    switch (typeId) {
      case "CODE128":
        return "Barcoder-2026";
      case "CODE39":
        return "PRO-CODE-39";
      case "CODE93":
        return "CODE93-SPEC";
      case "EAN13":
        return "978020137962";
      case "EAN8":
        return "5512345";
      case "UPC":
        return "01234567890";
      case "UPCE":
        return "0123456";
      case "ITF":
        return "12345678";
      case "MSI":
        return "1234567";
      case "PHARMACODE":
        return "12345";
      case "CODABAR":
        return "A123456B";
      case "GS1_128":
        return "(01)00012345678905";
      case "ISBN":
        return "9780306406157";
      case "POSTNET":
        return "12345";
      case "QR":
        return getDynamicUrl("/");
      case "PDF417":
        return "PDF417-STANDARD-DATA";
      case "DATAMATRIX":
        return "DATAMATRIX-DATA-2026";
      case "AZTEC":
        return "AZTEC-TICKET-99";
      default:
        return "Barcoder-2026";
    }
  };

  const [userInput, setUserInput] = useState<string>("Barcoder-2026");

  const [currentType, setCurrentType] = useState<string>("CODE128");
  const [isTypeModalOpen, setIsTypeModalOpen] = useState<boolean>(false);
  const [typeSearchQuery, setTypeSearchQuery] = useState<string>("");
  const [isSeoExpanded, setIsSeoExpanded] = useState<boolean>(false);
  const [isAutoDetectEnabled, setIsAutoDetectEnabled] = useState<boolean>(true);

  // --- ONLINE WEB BARCODE SCANNER STATES ---
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedResult, setScannedResult] = useState<{ format: string; text: string } | null>(null);
  const [scannerHistory, setScannerHistory] = useState<{ id: string; format: string; text: string; time: string }[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scannerFacingMode, setScannerFacingMode] = useState<"environment" | "user">("environment");
  const [hasScannerTorch, setHasScannerTorch] = useState<boolean>(false);
  const [isScannerTorchOn, setIsScannerTorchOn] = useState<boolean>(false);
  const [isDraggingScannerFile, setIsDraggingScannerFile] = useState<boolean>(false);
  const scannerVideoRef = useRef<HTMLVideoElement | null>(null);
  const scannerStreamRef = useRef<MediaStream | null>(null);
  const scannerIntervalRef = useRef<number | null>(null);
  const lastDecodedScanRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });

  // --- BULK BATCH GENERATOR STATES ---
  const [bulkInputMode, setBulkInputMode] = useState<"range" | "manual">("range");
  const [bulkInputText, setBulkInputText] = useState<string>("PROD_A01\nPROD_A02\nPROD_A03\n102856\n102857");
  const [bulkFormat, setBulkFormat] = useState<string>("CODE128");
  const [isBulkTypeModalOpen, setIsBulkTypeModalOpen] = useState<boolean>(false);
  const [bulkCodes, setBulkCodes] = useState<{ id: string; data: string; type: string; dataUrl: string }[]>([]);
  const [isGeneratingBulk, setIsGeneratingBulk] = useState<boolean>(false);
  const [isBulkSettingsModalOpen, setIsBulkSettingsModalOpen] = useState<boolean>(false);
  const [bulkAutoDetect, setBulkAutoDetect] = useState<boolean>(true);
  const [bulkScaleFactor, setBulkScaleFactor] = useState<number>(2);
  const [bulkDisplayValue, setBulkDisplayValue] = useState<boolean>(true);
  const [bulkCustomPrefix, setBulkCustomPrefix] = useState<string>("");

  // Sequential Range (Start to Last) states
  const [rangeStartCode, setRangeStartCode] = useState<string>("PROD-0001");
  const [rangeLastCode, setRangeLastCode] = useState<string>("PROD-0100");
  const [rangeCount, setRangeCount] = useState<number>(100);
  const [rangePrefix, setRangePrefix] = useState<string>("PROD-");
  const [rangeStartNum, setRangeStartNum] = useState<number>(1);
  const [rangePadding, setRangePadding] = useState<number>(4);
  const [rangeStep, setRangeStep] = useState<number>(1);
  const [rangeSuffix, setRangeSuffix] = useState<string>("");
  const [isAdvancedRangeOpen, setIsAdvancedRangeOpen] = useState<boolean>(false);

  // Pagination & filter for batch viewing
  const [bulkPage, setBulkPage] = useState<number>(1);
  const [bulkPerPage, setBulkPerPage] = useState<number>(40);
  const [bulkFilterQuery, setBulkFilterQuery] = useState<string>("");
  const [zipProgress, setZipProgress] = useState<{ current: number; total: number; label?: string } | null>(null);
  const [bulkA4Preset, setBulkA4Preset] = useState<BulkA4GridPresetId>("24-up");
  const [bulkPdfCutGuides, setBulkPdfCutGuides] = useState<boolean>(true);

  // Sync format pre-selection from all 18 indexable programmatic paths
  useEffect(() => {
    const cleanPath = currentPath.length > 1 && currentPath.endsWith("/")
      ? currentPath.slice(0, -1)
      : currentPath;
    const mappedFormat = PATH_TO_FORMAT_MAP[cleanPath];
    if (!mappedFormat || currentType === mappedFormat) return;

    let shouldUseDefaultSeed = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const hasExplicitData = Boolean(
        params.get("data") || params.get("code") || params.get("text")
      );
      if (hasExplicitData) {
        shouldUseDefaultSeed = false;
      } else {
        const rawSaved = localStorage.getItem("barcoderProLastWorkspace");
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved);
          if (
            parsed &&
            typeof parsed === "object" &&
            parsed.currentType === mappedFormat &&
            typeof parsed.userInput === "string" &&
            parsed.userInput.trim()
          ) {
            const { sanitized, isValidForFormat } = sanitizeBarcodeInput(parsed.userInput, mappedFormat);
            if (sanitized && isValidForFormat) {
              setUserInput(sanitized);
              shouldUseDefaultSeed = false;
            }
          }
        }
      }
    } catch {
      shouldUseDefaultSeed = true;
    }

    setCurrentType(mappedFormat);
    if (shouldUseDefaultSeed) {
      setUserInput(getDefaultSeedForFormat(mappedFormat));
    }
  }, [currentPath]);

  interface RecentItem {
    id: string;
    data: string;
    type: string;
    timestamp: number;
    pinned?: boolean;
  }

  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("barcoderProRecentList");
      if (saved) {
        setRecentItems(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not load recent items:", e);
    }
  }, []);

  const saveToHistory = (data: string, type: string) => {
    const trimmedData = data.trim();
    if (!trimmedData) return;
    setRecentItems(prev => {
      const existingMatch = prev.find(item => item.data === trimmedData && item.type === type);
      const filtered = prev.filter(item => !(item.data === trimmedData && item.type === type));
      const newItem: RecentItem = {
        id: existingMatch?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        data: trimmedData,
        type,
        timestamp: Date.now(),
        pinned: existingMatch?.pinned || false,
      };
      const pinnedList = [newItem, ...filtered].filter(i => i.pinned);
      const unpinnedList = [newItem, ...filtered].filter(i => !i.pinned);
      const updated = [...pinnedList, ...unpinnedList].slice(0, 20);
      try {
        localStorage.setItem("barcoderProRecentList", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const togglePinHistoryItem = (id: string) => {
    setRecentItems(prev => {
      const toggled = prev.map(item =>
        item.id === id ? { ...item, pinned: !item.pinned } : item
      );
      const sorted = [
        ...toggled.filter(i => i.pinned),
        ...toggled.filter(i => !i.pinned),
      ];
      try {
        localStorage.setItem("barcoderProRecentList", JSON.stringify(sorted));
      } catch (e) {}
      return sorted;
    });
  };

  const triggerInstantDownloadOfItem = async (data: string, type: string) => {
    try {
      const tempCanvas = document.createElement("canvas");
      let imgData: string | null = null;

      if (type === "QR") {
        await renderQRCode(tempCanvas, data, {
          width: Math.round(100 * scaleFactor),
          margin: 2,
          errorCorrectionLevel: qrErrorCorrectionLevel,
          color: { dark: "#000000", light: "#ffffff" }
        });
      } else if (["PDF417", "DATAMATRIX", "AZTEC"].includes(type)) {
        let bcid = type.toLowerCase();
        if (type === "DATAMATRIX") bcid = "datamatrix";
        if (type === "AZTEC") bcid = "azteccode";

        await renderBwipJs(tempCanvas, {
          bcid: bcid,
          text: data,
          scale: scaleFactor,
          includetext: true,
          textxalign: 'center',
          backgroundcolor: 'ffffff'
        });
      } else {
        await renderJsBarcode(tempCanvas, data, {
          format: type,
          lineColor: "#000000",
          width: 1.1 * scaleFactor,
          height: Math.round(40 * scaleFactor + 5),
          displayValue: true,
          fontSize: Math.round(7 * scaleFactor),
          margin: Math.round(6 * scaleFactor),
          background: "#ffffff"
        });
      }
      imgData = tempCanvas.toDataURL("image/png");
      if (imgData) {
        const a = document.createElement("a");
        const slicedInput = data.slice(0, 8) || "barcode";
        a.download = `BarcoderPro_${type}_${slicedInput}.png`;
        a.href = imgData;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast("✅ Downloaded!");
      }
    } catch (err) {
      console.error("Instant download error:", err);
      setCurrentType(type);
      setUserInput(data);
      setTimeout(() => {
        handleDownload();
      }, 150);
    }
  };

  // Regex-based helper function to automatically detect the matching barcode configuration format based on the user's string pattern
  const detectBarcodeType = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return null;

    // 1. URLs, URI Schemes, or Domain names -> QR CODE
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
    const schemePattern = /^(mailto:|tel:|sms:|wifi:|otpauth:|geo:|bitcoin:|ethereum:)/i;
    if (urlPattern.test(trimmed) || schemePattern.test(trimmed)) {
      return "QR";
    }

    // JSON syntax or Bracket-wrapped list formats -> QR CODE
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      return "QR";
    }

    // 2. Purely numeric patterns (prioritizing EAN or UPC standards by exact lengths)
    if (/^\d+$/.test(trimmed)) {
      const len = trimmed.length;
      if (len === 7 || len === 8) {
        return "EAN8";
      }
      if (len === 11 || len === 12) {
        return "UPC";
      }
      if (len === 13) {
        return "EAN13";
      }
      if (len === 14) {
        return "ITF";
      }
      // Numeric characters of any other length -> Code 128
      return "CODE128";
    }

    // 3. CODE39 Alphanumeric structures
    // Code 39 allows uppercase letters, digits, and a limited set of symbols (space, -, ., $, /, +, %)
    const code39Pattern = /^[A-Z0-9\-\.\$\/\+%\s]+$/;
    if (code39Pattern.test(trimmed)) {
      // Prioritize Code 39 if it contains letters, spaces, or symbols and is relatively short
      if (/[A-Z]/.test(trimmed) && trimmed.length <= 15) {
        return "CODE39";
      }
    }

    // 4. Large complex datasets or text sheets -> PDF417 format
    if (trimmed.length > 35) {
      return "PDF417";
    }

    // General string / letter / symbol inputs -> Code 128 fallback
    return "CODE128";
  };
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape") {
        setIsTypeModalOpen(false);
        setIsBulkTypeModalOpen(false);
        setIsBulkSettingsModalOpen(false);
        setIsSheetModalOpen(false);
        setIsOwnerGateOpen(false);
        setIsSeoHubOpen(false);
        setIsCommandPaletteOpen(false);
        setIsPrinterBridgeOpen(false);
        setOwnerGateError("");
        setTypeSearchQuery("");
        setActiveDropdown(null);
        setIsSeoExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isTypeModalOpen || activeDropdown) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isTypeModalOpen, activeDropdown]);

  // QR Error Correction Level (L, M, Q, H) - defaults to H for best reliability/scannability
  const [qrErrorCorrectionLevel, setQrErrorCorrectionLevel] = useState<"L" | "M" | "Q" | "H">("H");

  // Output Dimensions / Scale Factor multiplier (Range: 1 to 5)
  const [scaleFactor, setScaleFactor] = useState<number>(2);

  // Manual Barcode Dimensions in Pixels (User Pixel-Level Dimension Control)
  const [isCustomDimensionsActive, setIsCustomDimensionsActive] = useState<boolean>(false);
  const [customWidthPx, setCustomWidthPx] = useState<number>(300);
  const [customHeightPx, setCustomHeightPx] = useState<number>(100);

  // Dedicated A4 Sheet Canvas Print Preview Modal State & Post-Download Suggestions
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState<boolean>(false);
  const [lastDownloadedFormat, setLastDownloadedFormat] = useState<"png" | "svg" | "pdf" | null>(null);

  // Bulk Generator CSV Upload State & Reference
  const csvFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingCsv, setIsDraggingCsv] = useState<boolean>(false);

  // Automatically adjust default scaleFactor on mount or when viewport size shifts (unless pinned by shared preset URL)
  const hasUrlScaleOverrideRef = useRef<boolean>(false);
  useEffect(() => {
    if (hasUrlScaleOverrideRef.current) return;
    setScaleFactor(recommendedDefaultScale);
  }, [recommendedDefaultScale]);

  // Advanced styling options (Competitive features vs TEC-IT)
  const [foregroundColor, setForegroundColor] = useState<string>("#000000");
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
  const [displayValue, setDisplayValue] = useState<boolean>(true);
  const [customLabelTag, setCustomLabelTag] = useState<string>("");
  const [retailSticker, setRetailSticker] = useState<RetailStickerConfig>(() => ({
    ...DEFAULT_RETAIL_STICKER_CONFIG,
  }));
  const [downloadFormat, setDownloadFormat] = useState<"png" | "svg" | "pdf">("png");
  const [historySearchQuery, setHistorySearchQuery] = useState<string>("");

  // QR branding custom states
  const [qrLogoImage, setQrLogoImage] = useState<string | null>(null);
  const [qrLogoSize, setQrLogoSize] = useState<number>(18);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [qrFrameStyle, setQrFrameStyle] = useState<"none" | "classic-scan" | "modern-badge" | "tech-brackets" | "retro-dashed" | "gold-foil" | "circular-ring" | "double-frame">("none");
  const [qrFrameText, setQrFrameText] = useState<string>("SCAN ME");
  const [qrFrameColor, setQrFrameColor] = useState<string>("");
  const [qrFramePadding, setQrFramePadding] = useState<number>(12);
  const [isFrameEnabled, setIsFrameEnabled] = useState<boolean>(true);

  const resetQRFrameSettings = () => {
    setQrFrameStyle("none");
    setQrFramePadding(12);
    setQrFrameText("SCAN ME");
    setQrFrameColor("");
    setIsFrameEnabled(true);
    showToast("↺ QR Frame & padding settings reset!");
  };
  const [isDraggingOverQR, setIsDraggingOverQR] = useState<boolean>(false);
  const [isDraggingOverLogoSection, setIsDraggingOverLogoSection] = useState<boolean>(false);

  // States for interactive Static Policy Pages & Reviews
  const [contactName, setContactName] = useState<string>("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [contactMessage, setContactMessage] = useState<string>("");
  const [contactSubmitted, setContactSubmitted] = useState<boolean>(false);

  const [feedbackName, setFeedbackName] = useState<string>("");
  const [feedbackRole, setFeedbackRole] = useState<string>("Merchant");
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackHoverRating, setFeedbackHoverRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState<string>("");
  const [customReviews, setCustomReviews] = useState<any[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const renderTimeoutRef = useRef<number | null>(null);
  const renderSeqRef = useRef<number>(0);
  const didMountLogoEffectRef = useRef<boolean>(false);

  // Day (Light) vs Night (Dark) mode configuration state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem("barcoderProTheme");
      return savedTheme !== "light"; // Default state is Dark mode (Night setup)
    } catch (e) {
      return true;
    }
  });

  // Loading indicator for generated codes
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [didAutoFormat, setDidAutoFormat] = useState<boolean>(false);
  const [formatError, setFormatError] = useState<boolean>(false);

  // Auto-save valid entered barcodes after brief typing pause so returning shop owners get 1-click restore
  useEffect(() => {
    const clean = userInput.trim();
    if (clean.length < 3 || formatError) return;
    const timer = window.setTimeout(() => {
      saveToHistory(clean, currentType);
    }, 1400);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInput, currentType, formatError]);

  // Ratings states - zero mock numbers, real count from customReviews / localStorage
  const [avgRating, setAvgRating] = useState<number>(5.0);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewMessage, setReviewMessage] = useState<string>("Tap a star to rate Barcoder Pro");
  const [messageColor, setMessageColor] = useState<string>("text-slate-400");

  // Single Owner Command Center, 50 Claude Agents & Subscription Modal States
  const [isOwnerDashboardOpen, setIsOwnerDashboardOpen] = useState<boolean>(false);
  const [isClaudeAgentsOpen, setIsClaudeAgentsOpen] = useState<boolean>(false);
  const [isSeoHubOpen, setIsSeoHubOpen] = useState<boolean>(false);

  // Owner Authentication Protection (strictly in-memory session, no storage persistence)
  const [isOwnerAuth, setIsOwnerAuth] = useState<boolean>(() => isOwnerSessionActive());

  useEffect(() => {
    return subscribeOwnerSession((active) => {
      setIsOwnerAuth(active);
      if (!active) {
        setIsOwnerDashboardOpen(false);
        setIsClaudeAgentsOpen(false);
        setIsSeoHubOpen(false);
      }
    });
  }, []);

  const handleOwnerLogout = () => {
    lockOwnerSession();
    showToast("🔒 Owner mode locked successfully. Data protected.");
  };

  // Viral Referral & Customer Reward State (Double-Sided Perks)
  const [isReferralModalOpen, setIsReferralModalOpen] = useState<boolean>(false);
  const [referralState, setReferralState] = useState<ReferralState>(() => {
    const defaultCode = "BP-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    return {
      referralCode: defaultCode,
      referralCount: 0,
      unlockedTiers: [],
      claimedRewards: [],
    };
  });

  const updateReferralState = (newState: ReferralState) => {
    setReferralState(newState);
    try {
      localStorage.setItem("barcoder_referral_state", JSON.stringify(newState));
    } catch {}
  };

  // Command Palette & Thermal Printer Bridge States
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isPrinterBridgeOpen, setIsPrinterBridgeOpen] = useState<boolean>(false);

  // Dynamically calculate maximum bulk generation limit based on referrals
  const maxBulkLimit = referralState.referralCount >= 5 ? 10000 : referralState.referralCount >= 1 ? 1000 : 250;
  const [realSearchCount, setRealSearchCount] = useState<number>(0);

  // Non-blocking deferred hydration for secondary storage states to accelerate FCP
  useEffect(() => {
    try {
      const savedReviews = localStorage.getItem("barcoderProCustomReviews");
      if (savedReviews) setCustomReviews(JSON.parse(savedReviews));

      const savedRating = localStorage.getItem("barcoderProAvgRating");
      if (savedRating) setAvgRating(parseFloat(savedRating));

      const savedCount = localStorage.getItem("barcoderProReviewCount");
      if (savedCount) setReviewCount(parseInt(savedCount, 10));

      const savedReferral = localStorage.getItem("barcoder_referral_state");
      if (savedReferral) setReferralState(JSON.parse(savedReferral));

      const savedSearches = localStorage.getItem("real_search_count");
      if (savedSearches) setRealSearchCount(parseInt(savedSearches, 10));
    } catch (e) {
      console.warn("Deferred storage hydration:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("real_search_count", realSearchCount.toString());
    } catch {}
  }, [realSearchCount]);

  // Deep-Link URL Query Parameter Hydration (?type=CODE128&data=SKU123&fg=000000&bg=ffffff)
  // + Returning User Last-Workspace Auto-Persistence
  const [isWorkspaceHydrated, setIsWorkspaceHydrated] = useState<boolean>(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawType = (params.get("type") || params.get("format") || "").trim().toUpperCase();
      const rawData = params.get("data") || params.get("code") || params.get("text");
      const rawFg = params.get("fg");
      const rawBg = params.get("bg");
      const rawTag = params.get("tag") ?? params.get("label");
      const rawScale = params.get("scale");
      const parsedScale = rawScale ? Number(rawScale) : NaN;
      const hasValidScale = Number.isInteger(parsedScale) && parsedScale >= 1 && parsedScale <= 5;
      const rawDisp = params.get("disp");
      const hasValidDisp = rawDisp === "0" || rawDisp === "1";
      const rawEcc = (params.get("ecc") || "").trim().toUpperCase();
      const hasValidEcc = rawEcc === "L" || rawEcc === "M" || rawEcc === "Q" || rawEcc === "H";

      const normalizedType =
        rawType === "UPCA" ? "UPC" : rawType === "GS1-128" ? "GS1_128" : rawType;
      const validType = BARCODE_TYPES.some(t => t.id === normalizedType)
        ? normalizedType
        : null;

      const decodedSticker = decodeRetailStickerQueryParams(params);

      if (
        validType ||
        rawData ||
        rawTag !== null ||
        decodedSticker ||
        hasValidScale ||
        hasValidDisp ||
        hasValidEcc
      ) {
        const cleanPath = currentPath.length > 1 && currentPath.endsWith("/")
          ? currentPath.slice(0, -1)
          : currentPath;
        const activeFormat = validType || PATH_TO_FORMAT_MAP[cleanPath] || "CODE128";
        if (validType) {
          setCurrentType(validType);
          setIsAutoDetectEnabled(false);
        }
        if (rawData && rawData.trim()) {
          const { sanitized } = sanitizeBarcodeInput(rawData.trim(), activeFormat);
          if (sanitized) {
            setUserInput(sanitized);
          }
        }
        if (rawFg && /^#?[0-9a-fA-F]{6}$/.test(rawFg.trim())) {
          setForegroundColor(`#${rawFg.trim().replace("#", "")}`);
        }
        if (rawBg && /^#?[0-9a-fA-F]{6}$/.test(rawBg.trim())) {
          setBackgroundColor(`#${rawBg.trim().replace("#", "")}`);
        }
        if (rawTag !== null) {
          setCustomLabelTag(rawTag.trim().slice(0, 64));
        }
        if (hasValidScale) {
          hasUrlScaleOverrideRef.current = true;
          setScaleFactor(parsedScale);
        }
        if (hasValidDisp) {
          setDisplayValue(rawDisp === "1");
        }
        if (hasValidEcc) {
          setQrErrorCorrectionLevel(rawEcc as "L" | "M" | "Q" | "H");
        }
        if (decodedSticker) {
          setRetailSticker((prev) => sanitizeRetailStickerConfig({ ...prev, ...decodedSticker }));
        }
        setIsWorkspaceHydrated(true);
        return;
      }

      // Otherwise restore returning merchant's last active workspace
      const savedWorkspace = localStorage.getItem("barcoderProLastWorkspace");
      if (savedWorkspace) {
        const parsed = JSON.parse(savedWorkspace);
        if (parsed && typeof parsed === "object") {
          const cleanPath = currentPath.length > 1 && currentPath.endsWith("/")
            ? currentPath.slice(0, -1)
            : currentPath;
          const routeSpecificFormat = PATH_TO_FORMAT_MAP[cleanPath];
          const restoredType =
            routeSpecificFormat ||
            (BARCODE_TYPES.some(t => t.id === parsed.currentType) ? parsed.currentType : "CODE128");

          if (!routeSpecificFormat && restoredType) {
            setCurrentType(restoredType);
          }
          if (
            typeof parsed.userInput === "string" &&
            parsed.userInput.trim() &&
            (!routeSpecificFormat || routeSpecificFormat === parsed.currentType)
          ) {
            const { sanitized, isValidForFormat } = sanitizeBarcodeInput(parsed.userInput, restoredType);
            if (sanitized && isValidForFormat) {
              setUserInput(sanitized);
            }
          }
          if (typeof parsed.foregroundColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.foregroundColor)) {
            setForegroundColor(parsed.foregroundColor);
          }
          if (typeof parsed.backgroundColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.backgroundColor)) {
            setBackgroundColor(parsed.backgroundColor);
          }
          if (typeof parsed.customLabelTag === "string") {
            setCustomLabelTag(parsed.customLabelTag.slice(0, 64));
          }
          if (Number.isInteger(parsed.scaleFactor) && parsed.scaleFactor >= 1 && parsed.scaleFactor <= 5) {
            hasUrlScaleOverrideRef.current = true;
            setScaleFactor(parsed.scaleFactor);
          }
          if (typeof parsed.displayValue === "boolean") {
            setDisplayValue(parsed.displayValue);
          }
          if (parsed.qrErrorCorrectionLevel === "L" || parsed.qrErrorCorrectionLevel === "M" || parsed.qrErrorCorrectionLevel === "Q" || parsed.qrErrorCorrectionLevel === "H") {
            setQrErrorCorrectionLevel(parsed.qrErrorCorrectionLevel);
          }
          if (parsed.retailSticker && typeof parsed.retailSticker === "object") {
            setRetailSticker(sanitizeRetailStickerConfig(parsed.retailSticker));
          }
        }
      }
    } catch (err) {
      console.warn("Workspace restore skipped:", err);
    } finally {
      setIsWorkspaceHydrated(true);
    }
  }, []);

  // --- SAVED PROJECTS & FAVORITES VAULT STATE (WITH SUBTLECRYPTO VAULT LOCK) ---
  const [savedProjects, setSavedProjects] = useState<SavedBarcodeProject[]>([]);
  const [isVaultLockEnabled, setIsVaultLockEnabled] = useState<boolean>(false);
  const [isVaultLocked, setIsVaultLocked] = useState<boolean>(false);
  const [vaultTimeRemaining, setVaultTimeRemaining] = useState<number>(15 * 60);
  const [vaultMeta, setVaultMeta] = useState<{ itemCount: number; updatedAt: number | null }>({
    itemCount: 0,
    updatedAt: null,
  });
  const vaultSessionRef = useRef<VaultCryptoSession | null>(null);

  useEffect(() => {
    if (!isWorkspaceHydrated) return;
    try {
      if (isVaultLockEnabled) {
        localStorage.removeItem("barcoderProLastWorkspace");
        return;
      }
      localStorage.setItem(
        "barcoderProLastWorkspace",
        JSON.stringify({
          userInput,
          currentType,
          foregroundColor,
          backgroundColor,
          customLabelTag: customLabelTag.trim().slice(0, 64),
          scaleFactor,
          displayValue,
          qrErrorCorrectionLevel,
          retailSticker,
          updatedAt: Date.now(),
        })
      );
    } catch {}
  }, [isWorkspaceHydrated, userInput, currentType, foregroundColor, backgroundColor, customLabelTag, scaleFactor, displayValue, qrErrorCorrectionLevel, retailSticker, isVaultLockEnabled]);

  useEffect(() => {
    try {
      const encryptedEnvelope = readEncryptedVaultEnvelope();
      if (encryptedEnvelope) {
        try {
          localStorage.removeItem(LEGACY_PLAINTEXT_STORAGE_KEY);
        } catch {}
        setIsVaultLockEnabled(true);
        setIsVaultLocked(true);
        setVaultMeta({
          itemCount: encryptedEnvelope.itemCount,
          updatedAt: encryptedEnvelope.updatedAt,
        });
        setSavedProjects([]);
        return;
      }

      const raw = localStorage.getItem(LEGACY_PLAINTEXT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedProjects(parsed);
        }
      }
    } catch (err) {
      console.warn("Could not load saved projects:", err);
    }
  }, []);

  const persistSavedProjects = (nextList: SavedBarcodeProject[]): boolean => {
    if (isVaultLockEnabled) {
      if (isVaultLocked || !vaultSessionRef.current) {
        showToast("🔒 Projects Vault is locked. Unlock it first to save changes.");
        return false;
      }
      setSavedProjects(nextList);
      void saveProjectsWithSession(nextList, vaultSessionRef.current)
        .then((env) => {
          setVaultMeta({ itemCount: env.itemCount, updatedAt: env.updatedAt });
        })
        .catch((err) => {
          console.error("Failed to encrypt saved projects:", err);
          showToast("❌ Browser encryption failed. Verify HTTPS / SubtleCrypto support.");
        });
      return true;
    }

    setSavedProjects(nextList);
    try {
      localStorage.setItem(LEGACY_PLAINTEXT_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
    return true;
  };

  const handleEnableVaultLock = async (password: string) => {
    const res = await enableAndEncryptVault(savedProjects, password);
    vaultSessionRef.current = res.session;
    setIsVaultLockEnabled(true);
    setIsVaultLocked(false);
    setVaultMeta({ itemCount: res.envelope.itemCount, updatedAt: res.envelope.updatedAt });
    try {
      localStorage.removeItem("barcoderProLastWorkspace");
    } catch {}
    showToast("🔒 AES-256 Vault Lock enabled! Projects are now encrypted locally.");
  };

  const handleUnlockVault = async (password: string) => {
    const res = await unlockEncryptedVault(password);
    vaultSessionRef.current = res.session;
    setSavedProjects(res.projects);
    setIsVaultLockEnabled(true);
    setIsVaultLocked(false);
    setVaultMeta({ itemCount: res.envelope.itemCount, updatedAt: res.envelope.updatedAt });
    showToast(`🔓 Vault unlocked (${res.projects.length} project${res.projects.length === 1 ? "" : "s"})!`);
  };

  const handleLockVault = () => {
    vaultSessionRef.current = null;
    setSavedProjects([]);
    setIsVaultLocked(true);
    try {
      localStorage.removeItem("barcoderProLastWorkspace");
    } catch {}
    showToast("🔒 Vault locked and decrypted data cleared from memory.");
  };

  // Auto-lock encrypted vault on tab close (pagehide) or 15 minutes of inactivity with visual countdown timer
  useEffect(() => {
    if (!isVaultLockEnabled || isVaultLocked) return;

    const AUTO_LOCK_DURATION_MS = 15 * 60 * 1000;
    let expiresAt = Date.now() + AUTO_LOCK_DURATION_MS;

    let idleTimer: number | null = null;
    let intervalTimer: number | null = null;

    const autoLock = () => {
      vaultSessionRef.current = null;
      setSavedProjects([]);
      setIsVaultLocked(true);
      setVaultTimeRemaining(0);
    };

    const resetTimer = () => {
      expiresAt = Date.now() + AUTO_LOCK_DURATION_MS;
      setVaultTimeRemaining(15 * 60);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(autoLock, AUTO_LOCK_DURATION_MS);
    };

    const updateCountdown = () => {
      const leftSec = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setVaultTimeRemaining(leftSec);
      if (leftSec <= 0) {
        autoLock();
      }
    };

    resetTimer();
    intervalTimer = window.setInterval(updateCountdown, 1000);

    const handlePageHide = () => {
      autoLock();
    };

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll", "mousemove", "touchstart"];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (intervalTimer !== null) window.clearInterval(intervalTimer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [isVaultLockEnabled, isVaultLocked]);

  const handleChangeVaultPassword = async (currentPassword: string, newPassword: string) => {
    const res = await changeVaultPassword(currentPassword, newPassword);
    vaultSessionRef.current = res.session;
    setSavedProjects(res.projects);
    setVaultMeta({ itemCount: res.envelope.itemCount, updatedAt: res.envelope.updatedAt });
    showToast("🔑 Vault password updated with fresh salt & IV!");
  };

  const handleDisableVaultLock = async (password: string) => {
    const decryptedProjects = await disableVaultEncryption(password);
    vaultSessionRef.current = null;
    setSavedProjects(decryptedProjects);
    setIsVaultLockEnabled(false);
    setIsVaultLocked(false);
    setVaultMeta({ itemCount: 0, updatedAt: null });
    showToast("🔓 Vault Lock removed. Projects restored to standard local storage.");
  };

  const handleResetLockedVault = () => {
    clearEncryptedVault();
    vaultSessionRef.current = null;
    setSavedProjects([]);
    setIsVaultLockEnabled(false);
    setIsVaultLocked(false);
    setVaultMeta({ itemCount: 0, updatedAt: null });
    showToast("🗑️ Encrypted vault cleared. You can now start fresh.");
  };

  const handleSaveProject = (
    name: string,
    category: ProjectCategory,
    markFavorite: boolean
  ) => {
    if (isVaultLockEnabled && isVaultLocked) {
      showToast("🔒 Unlock your Projects Vault first to encrypt & save new projects.");
      return;
    }
    const cleanData = userInput.trim() || getDefaultSeedForFormat(currentType);
    const now = Date.now();
    const newProj: SavedBarcodeProject = {
      id: `proj-${now}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim() || `${currentType} • ${cleanData.slice(0, 18)}`,
      category,
      data: cleanData,
      type: currentType,
      foregroundColor,
      backgroundColor,
      scaleFactor,
      displayValue,
      qrErrorCorrectionLevel,
      qrFrameStyle,
      qrFrameText,
      customLabelTag: customLabelTag.trim().slice(0, 64),
      retailSticker: hasRetailStickerData(retailSticker) || retailSticker.enabled ? retailSticker : undefined,
      isFavorite: markFavorite,
      createdAt: now,
      updatedAt: now,
    };
    if (persistSavedProjects([newProj, ...savedProjects].slice(0, 100))) {
      showToast(`💾 Saved "${newProj.name}" to Projects Vault!`);
    }
  };

  const handleQuickSaveActiveProject = () => {
    if (isVaultLockEnabled && isVaultLocked) {
      showToast("🔒 Projects Vault is locked. Enter your vault password to save this project.");
      navigate("/saved-projects");
      return;
    }
    const cleanData = userInput.trim() || getDefaultSeedForFormat(currentType);
    const defaultCategory: ProjectCategory =
      currentType === "QR"
        ? cleanData.startsWith("upi://") || cleanData.startsWith("WIFI:")
          ? "Payment & Wi-Fi"
          : "QR Campaign"
        : ["GS1_128", "ITF", "CODE39", "CODE93"].includes(currentType)
          ? "Warehouse & Logistics"
          : "Retail SKU";
    handleSaveProject(`${currentType} — ${cleanData.slice(0, 20)}`, defaultCategory, true);
  };

  const handleLoadSavedProject = (project: SavedBarcodeProject) => {
    setIsAutoDetectEnabled(false);
    setCurrentType(project.type);
    setUserInput(project.data);
    setForegroundColor(project.foregroundColor || "#000000");
    setBackgroundColor(project.backgroundColor || "#ffffff");
    setScaleFactor(project.scaleFactor || 2);
    setDisplayValue(project.displayValue ?? true);
    setCustomLabelTag((project.customLabelTag || "").slice(0, 64));
    if (project.retailSticker) {
      setRetailSticker(sanitizeRetailStickerConfig(project.retailSticker));
    } else {
      setRetailSticker({ ...DEFAULT_RETAIL_STICKER_CONFIG });
    }
    if (project.qrErrorCorrectionLevel) {
      setQrErrorCorrectionLevel(project.qrErrorCorrectionLevel);
    }
    if (project.qrFrameStyle) {
      setQrFrameStyle(project.qrFrameStyle as any);
    }
    if (project.qrFrameText) {
      setQrFrameText(project.qrFrameText);
    }
    const targetRoute = FORMAT_ROUTE_MAP[project.type] || "/";
    navigate(targetRoute);
    showToast(`📂 Loaded project: ${project.name}`);
  };

  const handleToggleFavoriteProject = (id: string) => {
    const updated = savedProjects.map((p) =>
      p.id === id ? { ...p, isFavorite: !p.isFavorite, updatedAt: Date.now() } : p
    );
    persistSavedProjects(updated);
  };

  const handleRenameSavedProject = (
    id: string,
    nextName: string,
    nextCategory: ProjectCategory
  ) => {
    const updated = savedProjects.map((p) =>
      p.id === id
        ? { ...p, name: nextName, category: nextCategory, updatedAt: Date.now() }
        : p
    );
    persistSavedProjects(updated);
    showToast("✏️ Project updated!");
  };

  const handleDeleteSavedProject = (id: string) => {
    const updated = savedProjects.filter((p) => p.id !== id);
    persistSavedProjects(updated);
    showToast("🗑️ Project removed from vault");
  };

  const handleImportSavedProjects = (imported: SavedBarcodeProject[]) => {
    const existingIds = new Set(savedProjects.map((p) => p.id));
    const merged = [
      ...imported.filter((p) => !existingIds.has(p.id)),
      ...savedProjects,
    ].slice(0, 100);
    persistSavedProjects(merged);
    showToast(`✅ Imported ${imported.length} saved project(s)!`);
  };

  const handleShareDirectLink = async () => {
    const cleanData = userInput.trim() || getDefaultSeedForFormat(currentType);
    const cleanTag = customLabelTag.trim().slice(0, 64);
    const targetRoute = FORMAT_ROUTE_MAP[currentType] || "/";
    const params = new URLSearchParams();
    params.set("type", currentType);
    params.set("data", cleanData);
    if (foregroundColor !== "#000000") {
      params.set("fg", foregroundColor.replace("#", ""));
    }
    if (backgroundColor !== "#ffffff") {
      params.set("bg", backgroundColor.replace("#", ""));
    }
    if (cleanTag) {
      params.set("tag", cleanTag);
    }
    if (scaleFactor !== 2) {
      params.set("scale", String(scaleFactor));
    }
    if (!displayValue) {
      params.set("disp", "0");
    }
    if (currentType === "QR" && qrErrorCorrectionLevel !== "H") {
      params.set("ecc", qrErrorCorrectionLevel);
    }
    const stickerParams = encodeRetailStickerQueryParams(retailSticker);
    for (const [k, v] of Object.entries(stickerParams)) {
      params.set(k, v);
    }
    const shareUrl = `${getBaseUrl()}${targetRoute}?${params.toString()}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast(
          cleanTag || retailSticker.enabled
            ? "🔗 Shareable Preset Link (with Tag & Sticker settings) copied for instant team reuse!"
            : "🔗 Shareable Preset Link copied! Share with your team or paste in Excel / Google Sheets."
        );
      } else {
        showToast(`🔗 Link ready: ${shareUrl}`);
      }
    } catch {
      showToast("🔗 Unable to copy automatically — please copy from address bar.");
    }
  };

  const handleExportHistoryCsv = () => {
    if (recentItems.length === 0) return;
    const escapeCsvCell = (val: string) => `"${val.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    const header = "Barcode_Data,Symbology_Format,Pinned_Favorite,Generated_ISO_Time";
    const rows = recentItems.map(item =>
      [
        escapeCsvCell(item.data),
        escapeCsvCell(item.type),
        item.pinned ? "YES" : "NO",
        escapeCsvCell(new Date(item.timestamp).toISOString()),
      ].join(",")
    );
    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BarcoderPro_History_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("📊 Exported history to CSV!");
  };

  // Strict Single Owner Gate & Authentication States (Verified Owner Only)
  const [isOwnerGateOpen, setIsOwnerGateOpen] = useState<boolean>(false);
  const [pendingAdminTarget, setPendingAdminTarget] = useState<"fleet" | "agents" | "seo" | null>(null);
  const [ownerGateEmail, setOwnerGateEmail] = useState<string>("");
  const [ownerGatePin, setOwnerGatePin] = useState<string>("");
  const [ownerGateError, setOwnerGateError] = useState<string>("");

  const logoTapRef = useRef<{ count: number; lastTime: number }>({ count: 0, lastTime: 0 });

  const getOwnerLockoutSeconds = (): number => getOwnerLockoutRemainingSeconds();

  const getOwnerFailCount = (): number => getOwnerFailAttempts();

  const recordOwnerFail = () => {
    recordOwnerFailAttempt();
  };

  const clearOwnerFails = () => {
    clearOwnerFailAttempts();
  };

  const checkIsOwnerAuthenticated = (): boolean => {
    return isOwnerSessionActive();
  };

  const triggerOwnerGate = (target: "fleet" | "agents" | "seo") => {
    const lockoutSec = getOwnerLockoutSeconds();
    if (lockoutSec > 0) {
      const mins = Math.ceil(lockoutSec / 60);
      showToast(`🚨 System Locked: Too many failed password attempts. Try again in ${mins} minute(s).`);
      return;
    }

    if (checkIsOwnerAuthenticated()) {
      if (target === "fleet") setIsOwnerDashboardOpen(true);
      else if (target === "seo") setIsSeoHubOpen(true);
      else setIsClaudeAgentsOpen(true);
      showToast("👑 Owner identity confirmed.");
    } else {
      setPendingAdminTarget(target);
      setOwnerGateEmail("");
      setOwnerGatePin("");
      setOwnerGateError("");
      setIsOwnerGateOpen(true);
    }
  };

  // Secret 5-tap on shield logo "B" for Owner mobile/desktop quick access
  const handleLogoTap = () => {
    const now = Date.now();
    if (now - logoTapRef.current.lastTime > 2500) {
      logoTapRef.current = { count: 1, lastTime: now };
    } else {
      logoTapRef.current.count += 1;
      logoTapRef.current.lastTime = now;
      if (logoTapRef.current.count >= 5) {
        logoTapRef.current.count = 0;
        triggerOwnerGate("fleet");
      }
    }
  };

  // Single Owner Secret Access listener (Ctrl+Shift+O for Fleet, Ctrl+Shift+A for Agents, Ctrl+Shift+S for SEO)
  // Or append ?admin=owner or ?manage=fleet or ?admin=seo to the URL
  useEffect(() => {
    const handleAdminKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        triggerOwnerGate("fleet");
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        triggerOwnerGate("agents");
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        triggerOwnerGate("seo");
      }
    };
    window.addEventListener("keydown", handleAdminKey);

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has("admin") || params.has("manage")) {
        let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
        if (!robotsMeta) {
          robotsMeta = document.createElement("meta");
          robotsMeta.name = "robots";
          document.head.appendChild(robotsMeta);
        }
        robotsMeta.content = "noindex, nofollow";
        document.querySelectorAll('link[rel="canonical"]').forEach((node) => node.parentNode?.removeChild(node));
      }
      if (params.get("admin") === "owner" || params.get("manage") === "fleet") {
        triggerOwnerGate("fleet");
      } else if (params.get("admin") === "agents" || params.get("manage") === "agents") {
        triggerOwnerGate("agents");
      } else if (params.get("admin") === "seo" || params.get("manage") === "seo") {
        triggerOwnerGate("seo");
      }
    } catch {}

    return () => window.removeEventListener("keydown", handleAdminKey);
  }, []);

  // Notifications Toast & Floating Clipboard Badge
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [clipboardBadgeEvent, setClipboardBadgeEvent] = useState<ClipboardCopyEvent | null>(null);
  const [isPreviewAnimating, setIsPreviewAnimating] = useState<boolean>(true);

  // Detect active mobile/tablet software keyboard or text input focus to keep live preview + active input visible together
  useEffect(() => {
    if (typeof window === "undefined") return;
    let blurTimer: number | null = null;

    const isEditableElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (tag === "INPUT") {
        const type = (el as HTMLInputElement).type?.toLowerCase() || "text";
        return !["button", "checkbox", "radio", "range", "color", "file", "submit", "reset"].includes(type);
      }
      return el.isContentEditable;
    };

    const syncKeyboardState = () => {
      const vv = window.visualViewport;
      const narrowViewport = window.innerWidth < 1024;
      const shrunkByKeyboard = vv ? vv.height < window.innerHeight * 0.8 : false;
      const focusedEditable = isEditableElement(document.activeElement);
      const shouldCompact = narrowViewport && (shrunkByKeyboard || focusedEditable);

      if (shouldCompact) {
        document.documentElement.setAttribute("data-keyboard-open", "true");
      } else {
        document.documentElement.removeAttribute("data-keyboard-open");
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (blurTimer) {
        window.clearTimeout(blurTimer);
        blurTimer = null;
      }
      if (!isEditableElement(e.target)) return;
      syncKeyboardState();
      if (window.innerWidth < 1024 && e.target instanceof HTMLElement) {
        const target = e.target;
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 160);
      }
    };

    const handleFocusOut = () => {
      if (blurTimer) window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(syncKeyboardState, 160);
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    window.addEventListener("resize", syncKeyboardState);
    window.visualViewport?.addEventListener("resize", syncKeyboardState);

    return () => {
      if (blurTimer) window.clearTimeout(blurTimer);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      window.removeEventListener("resize", syncKeyboardState);
      window.visualViewport?.removeEventListener("resize", syncKeyboardState);
      document.documentElement.removeAttribute("data-keyboard-open");
    };
  }, []);

  // --- A4 Sheet Label Printer State Declarations ---
  const [isSheetModalOpen, setIsSheetModalOpen] = useState<boolean>(false);

  interface SheetPreset {
    id: string;
    name: string;
    cols: number;
    rows: number;
    labelWidthMm: number;
    labelHeightMm: number;
    marginTopMm: number;
    marginLeftMm: number;
    gapHorizontalMm: number;
    gapVerticalMm: number;
  }

  const SHEET_PRESETS: SheetPreset[] = [
    { id: "avery_5160", name: "Avery 5160 (3x10 Grid, 30 Labels)", cols: 3, rows: 10, labelWidthMm: 66.7, labelHeightMm: 25.4, marginTopMm: 12.7, marginLeftMm: 4.8, gapHorizontalMm: 3.1, gapVerticalMm: 0 },
    { id: "avery_5163", name: "Avery 5163 (2x5 Large, 10 Labels)", cols: 2, rows: 5, labelWidthMm: 101.6, labelHeightMm: 50.8, marginTopMm: 12.7, marginLeftMm: 4.2, gapHorizontalMm: 3.5, gapVerticalMm: 0 },
    { id: "standard_24", name: "Standard 24-up Grid (3x8, 24 Labels)", cols: 3, rows: 8, labelWidthMm: 64, labelHeightMm: 34, marginTopMm: 10, marginLeftMm: 8, gapHorizontalMm: 2, gapVerticalMm: 2 },
    { id: "small_40", name: "Small Stickers (4x10 Grid, 40 Labels)", cols: 4, rows: 10, labelWidthMm: 45, labelHeightMm: 25, marginTopMm: 15, marginLeftMm: 10, gapHorizontalMm: 2, gapVerticalMm: 2 },
    { id: "large_12", name: "Large Logistics (2x6 Grid, 12 Labels)", cols: 2, rows: 6, labelWidthMm: 99, labelHeightMm: 42.3, marginTopMm: 15, marginLeftMm: 6, gapHorizontalMm: 4, gapVerticalMm: 0 },
    { id: "custom", name: "Custom Manual Dimensions", cols: 3, rows: 8, labelWidthMm: 65, labelHeightMm: 30, marginTopMm: 10, marginLeftMm: 10, gapHorizontalMm: 2, gapVerticalMm: 2 }
  ];

  const [selectedPresetId, setSelectedPresetId] = useState<string>("standard_24");
  const [sheetCols, setSheetCols] = useState<number>(3);
  const [sheetRows, setSheetRows] = useState<number>(8);
  const [labelWidthMm, setLabelWidthMm] = useState<number>(64);
  const [labelHeightMm, setLabelHeightMm] = useState<number>(34);
  const [marginTopMm, setMarginTopMm] = useState<number>(10);
  const [marginLeftMm, setMarginLeftMm] = useState<number>(8);
  const [gapHorizontalMm, setGapHorizontalMm] = useState<number>(2);
  const [gapVerticalMm, setGapVerticalMm] = useState<number>(2);

  const [fillMode, setFillMode] = useState<"repeat" | "sequential">("repeat");
  const [skipLabelsCount, setSkipLabelsCount] = useState<number>(0);
  const [totalCopiesToPrint, setTotalCopiesToPrint] = useState<number>(24);

  const [showSheetBorders, setShowSheetBorders] = useState<boolean>(true);
  const [showSheetText, setShowSheetText] = useState<boolean>(true);
  const [showSafePrintZone, setShowSafePrintZone] = useState<boolean>(true);
  const [showItemIndex, setShowItemIndex] = useState<boolean>(false);

  const [previewCells, setPreviewCells] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [previewPageIdx, setPreviewPageIdx] = useState<number>(0);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState<boolean>(false);

  const applyPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = SHEET_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setSheetCols(preset.cols);
      setSheetRows(preset.rows);
      setLabelWidthMm(preset.labelWidthMm);
      setLabelHeightMm(preset.labelHeightMm);
      setMarginTopMm(preset.marginTopMm);
      setMarginLeftMm(preset.marginLeftMm);
      setGapHorizontalMm(preset.gapHorizontalMm);
      setGapVerticalMm(preset.gapVerticalMm);
      setTotalCopiesToPrint(preset.cols * preset.rows);
      setPreviewPageIdx(0);
    }
  };

  const createBarcodeDataURL = async (data: string, type: string): Promise<string> => {
    try {
      const tempCanvas = document.createElement("canvas");
      
      if (type === "QR") {
        await renderQRCode(tempCanvas, data, {
          width: 250,
          margin: 1,
          errorCorrectionLevel: "H",
          color: { dark: "#000000", light: "#ffffff" }
        });
        return tempCanvas.toDataURL("image/png");
      } else if (["PDF417", "DATAMATRIX", "AZTEC"].includes(type)) {
        let bcid = type.toLowerCase();
        if (type === "DATAMATRIX") bcid = "datamatrix";
        if (type === "AZTEC") bcid = "azteccode";

        await renderBwipJs(tempCanvas, {
          bcid: bcid,
          text: data,
          scale: 2.5,
          includetext: showSheetText,
          textxalign: 'center',
          backgroundcolor: 'ffffff'
        });
        return tempCanvas.toDataURL("image/png");
      } else {
        await renderJsBarcode(tempCanvas, data, {
          format: type,
          lineColor: "#000000",
          width: 2.0,
          height: 55,
          displayValue: showSheetText,
          fontSize: 13,
          margin: 4,
          background: "#ffffff"
        });
        return tempCanvas.toDataURL("image/png");
      }
    } catch (err) {
      console.warn("Error background rendering preview:", err);
      return "";
    }
  };

  const generateLabelCells = async () => {
    const activeData = userInput.trim() || getDefaultSeedForFormat(currentType);
    const activeType = currentType;

    const cache: Record<string, string> = {};
    const getImageData = async (data: string, type: string) => {
      const cacheKey = `${type}-${data}`;
      if (cache[cacheKey]) return cache[cacheKey];
      const url = await createBarcodeDataURL(data, type);
      cache[cacheKey] = url;
      return url;
    };

    const listToEmit: { data: string; type: string }[] = [];
    if (fillMode === "repeat") {
      for (let i = 0; i < totalCopiesToPrint; i++) {
        listToEmit.push({ data: activeData, type: activeType });
      }
    } else {
      const items = recentItems.length > 0 ? recentItems : [{ data: activeData, type: activeType }];
      for (let i = 0; i < totalCopiesToPrint; i++) {
        const item = items[i % items.length];
        listToEmit.push({ data: item.data, type: item.type });
      }
    }

    const capacityPerPage = sheetCols * sheetRows;
    const totalFilledSlots = skipLabelsCount + listToEmit.length;
    const totalPagesNeeded = Math.ceil(totalFilledSlots / capacityPerPage) || 1;
    const totalSlotsToLayout = totalPagesNeeded * capacityPerPage;

    const cells: { type: "blank" | "barcode"; data?: string; barcodeType?: string; imgDataUrl?: string; index?: number }[] = [];

    let barcodeIndex = 0;
    for (let slotIdx = 0; slotIdx < totalSlotsToLayout; slotIdx++) {
      if (slotIdx < skipLabelsCount) {
        cells.push({ type: "blank" });
      } else if (barcodeIndex < listToEmit.length) {
        const item = listToEmit[barcodeIndex];
        const imgUrl = await getImageData(item.data, item.type);
        cells.push({
          type: "barcode",
          data: item.data,
          barcodeType: item.type,
          imgDataUrl: imgUrl,
          index: barcodeIndex + 1
        });
        barcodeIndex++;
      } else {
        cells.push({ type: "blank" });
      }
    }

    return { cells, totalPages: totalPagesNeeded };
  };

  // Re-generate preview list when values are changed
  useEffect(() => {
    if (!isSheetModalOpen) return;
    
    let isMounted = true;
    setIsGeneratingPreview(true);
    generateLabelCells().then(res => {
      if (isMounted) {
        setPreviewCells(res.cells);
        setTotalPages(res.totalPages);
        
        // Clamp preview page index
        if (previewPageIdx >= res.totalPages) {
          setPreviewPageIdx(Math.max(0, res.totalPages - 1));
        }
        setIsGeneratingPreview(false);
      }
    }).catch((e) => {
      console.error(e);
      if (isMounted) setIsGeneratingPreview(false);
    });

    return () => {
      isMounted = false;
    };
  }, [
    isSheetModalOpen, selectedPresetId, sheetCols, sheetRows, labelWidthMm, labelHeightMm, 
    marginTopMm, marginLeftMm, gapHorizontalMm, gapVerticalMm, fillMode, skipLabelsCount, 
    totalCopiesToPrint, showSheetText, userInput, currentType, recentItems, customLabelTag
  ]);

  const handlePrintSheet = async () => {
    setIsGeneratingPreview(true);
    try {
      const { cells, totalPages } = await generateLabelCells();
      
      const iframe = document.createElement("iframe");
      iframe.style.position = "absolute";
      iframe.style.width = "0px";
      iframe.style.height = "0px";
      iframe.style.border = "none";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!iframeDoc) {
        showToast("❌ Unable to initialize print document.");
        setIsGeneratingPreview(false);
        return;
      }

      iframeDoc.open();
      
      let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>A4 Labels Sheet - Barcoder Pro</title>
          <style>
            @media print {
              @page {
                size: A4 portrait;
                margin: 0;
              }
              body {
                margin: 0;
                padding: 0;
                background: #ffffff;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .page-container {
                page-break-after: always;
              }
              .page-container:last-child {
                page-break-after: avoid;
              }
            }
            body {
              margin: 0;
              background-color: #ffffff;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
            }
            .page-container {
              width: 210mm;
              height: 297mm;
              box-sizing: border-box;
              position: relative;
              overflow: hidden;
              background-color: #ffffff;
            }
            .grid-container {
              display: grid;
              grid-template-columns: repeat(${sheetCols}, ${labelWidthMm}mm);
              grid-auto-rows: ${labelHeightMm}mm;
              column-gap: ${gapHorizontalMm}mm;
              row-gap: ${gapVerticalMm}mm;
              width: 100%;
              height: 100%;
              box-sizing: border-box;
            }
            .cell {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
              box-sizing: border-box;
              background-color: #ffffff;
              padding: 1.5mm;
              overflow: hidden;
            }
            .cell-border {
              border: 0.1mm dotted rgba(0, 0, 0, 0.2);
            }
            .barcode-img {
              max-width: 100%;
              max-height: 72%;
              object-fit: contain;
              image-rendering: -webkit-optimize-contrast;
              image-rendering: crisp-edges;
              image-rendering: pixelated;
            }
            .barcode-text {
              margin-top: 1.2mm;
              font-family: SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace;
              font-weight: bold;
              font-size: 7pt;
              line-height: 1.1;
              color: #000000;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              max-width: 100%;
            }
            .barcode-custom-tag {
              margin-top: 0.7mm;
              font-weight: 700;
              font-size: 6.5pt;
              line-height: 1.1;
              color: #0f172a;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              max-width: 100%;
            }
          </style>
        </head>
        <body>
      `;

      const safeSheetTag = customLabelTag
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

      for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
        const pageCells = cells.slice(pageIdx * (sheetCols * sheetRows), (pageIdx + 1) * (sheetCols * sheetRows));
        
        htmlContent += `
          <div class="page-container" style="padding-top: ${marginTopMm}mm; padding-bottom: ${marginTopMm}mm; padding-left: ${marginLeftMm}mm; padding-right: ${marginLeftMm}mm;">
            <div class="grid-container">
        `;

        pageCells.forEach((cell) => {
          if (cell.type === "blank") {
            htmlContent += `
              <div class="cell" style="width: ${labelWidthMm}mm; height: ${labelHeightMm}mm;">
              </div>
            `;
          } else {
            const hasBorderClass = showSheetBorders ? 'cell-border' : '';
            const safeCellData = (cell.data || "")
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#39;");
            htmlContent += `
              <div class="cell ${hasBorderClass}" style="width: ${labelWidthMm}mm; height: ${labelHeightMm}mm;">
                ${cell.imgDataUrl ? `<img class="barcode-img" src="${cell.imgDataUrl}" />` : ''}
                ${showSheetText && safeCellData ? `<div class="barcode-text">${safeCellData}</div>` : ''}
                ${safeSheetTag ? `<div class="barcode-custom-tag">${safeSheetTag}</div>` : ''}
              </div>
            `;
          }
        });

        htmlContent += `
            </div>
          </div>
        `;
      }

      htmlContent += `
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
                setTimeout(() => {
                  window.parent.document.body.removeChild(window.frameElement);
                }, 1000);
              }, 400);
            };
          </script>
        </body>
        </html>
      `;

      iframeDoc.open();
      iframeDoc.write(htmlContent);
      iframeDoc.close();
      showToast("🖨️ Launching Full A4 Sheet Print...");
    } catch (err) {
      console.error("Failed to compile print output:", err);
      showToast("❌ Print compilation error.");
    } finally {
      setIsGeneratingPreview(false);
    }
  };
  // --- End of A4 Sheet Label Printer State Declarations ---

  // Canvas and QR wrapper refs
  const barcodeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barcodeCanvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const [wrapperWidth, setWrapperWidth] = useState<number>(400);
  const [qrContainerWidth, setQrContainerWidth] = useState<number>(400);

  // ResizeObserver to track barcode-canvas-wrapper width for optimal responsive sizing
  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentWrapper = barcodeCanvasWrapperRef.current;
    if (!currentWrapper) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const rect = entries[0].contentRect;
      if (rect && rect.width > 0) {
        setWrapperWidth(rect.width);
      }
    });

    observer.observe(currentWrapper);
    return () => {
      observer.disconnect();
    };
  }, []);

  // ResizeObserver hook attached to #qrcode-canvas-wrapper element monitoring container width and triggering dynamic QR re-renders
  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentContainer = qrContainerRef.current || document.getElementById("qrcode-canvas-wrapper");
    if (!currentContainer) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const rect = entries[0].contentRect;
      if (rect && rect.width > 0) {
        setQrContainerWidth(rect.width);
      }
    });

    observer.observe(currentContainer);
    return () => {
      observer.disconnect();
    };
  }, [currentType, isCameraActive]);

  // Persists active theme choice
  useEffect(() => {
    try {
      localStorage.setItem("barcoderProTheme", isDarkMode ? "dark" : "light");
    } catch (e) {}
  }, [isDarkMode]);

  // Load verified rating figures from browser
  useEffect(() => {
    try {
      const savedAvg = localStorage.getItem("barcoderProAvgRating");
      const savedCount = localStorage.getItem("barcoderProReviewCount");
      if (savedAvg && savedCount) {
        setAvgRating(parseFloat(savedAvg));
        setReviewCount(parseInt(savedCount, 10));
      }
    } catch (e) {}
  }, []);

  // Defer non-critical ads, analytics, cookie banner, and below-fold modules until after first paint + idle or first user interaction
  const [isNonCriticalReady, setIsNonCriticalReady] = useState<boolean>(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    let activated = false;
    let rafId = 0;
    let timerId: number | null = null;
    const activate = () => {
      if (activated) return;
      activated = true;
      setIsNonCriticalReady(true);
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("scroll", activate);
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("touchstart", activate);
      window.removeEventListener("keydown", activate);
      window.removeEventListener("barcoder:open-cookie-banner", activate);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
    window.addEventListener("scroll", activate, { once: true, passive: true });
    window.addEventListener("pointerdown", activate, { once: true, passive: true });
    window.addEventListener("touchstart", activate, { once: true, passive: true });
    window.addEventListener("keydown", activate, { once: true, passive: true });
    window.addEventListener("barcoder:open-cookie-banner", activate, { once: true });
    rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(activate, 1200);
    });
    return cleanup;
  }, []);

  // Prewarm primary barcode engine immediately & paint initial preview with 0ms debounce for faster Mobile LCP
  const isInitialBarcodeRenderRef = useRef<boolean>(true);
  useEffect(() => {
    void getJsBarcode();
  }, []);

  // Sync / render barcodes whenever inputs change (0ms initial paint, 120ms debounce for responsive typing)
  useEffect(() => {
    if (isInitialBarcodeRenderRef.current) {
      isInitialBarcodeRenderRef.current = false;
      generateCode();
      return;
    }
    const timer = setTimeout(() => {
      generateCode();
    }, 120);
    return () => clearTimeout(timer);
  }, [userInput, currentType, qrErrorCorrectionLevel, scaleFactor, foregroundColor, backgroundColor, displayValue, qrLogoImage, qrLogoSize, qrFrameStyle, qrFrameText, qrFrameColor, responsiveQrWidth, wrapperWidth, qrContainerWidth, isCustomDimensionsActive, customWidthPx, customHeightPx]);

  const selectType = (typeId: string, disableAutoDetect = true) => {
    setCurrentType(typeId);
    if (disableAutoDetect) {
      setIsAutoDetectEnabled(false);
    }

    // Auto populate best suited generic format default values (The Seed values)
    setUserInput(getDefaultSeedForFormat(typeId));
  };

  const handleSelectSymbology = (typeId: string, closeModal = false) => {
    const targetRoute = FORMAT_ROUTE_MAP[typeId];
    if (targetRoute && currentPath !== targetRoute) {
      navigate(targetRoute);
      setIsAutoDetectEnabled(false);
    } else {
      selectType(typeId);
    }
    if (closeModal) {
      setIsTypeModalOpen(false);
      setTypeSearchQuery("");
    }
  };

  const renderSymbologyFormatButtons = (
    items: BarcodeType[],
    onSelect: (typeId: string) => void,
    darkSurface: boolean = isDarkMode,
    allowWrap: boolean = false
  ) =>
    items.map((type) => {
      const isActive = currentType === type.id;
      return (
        <button
          key={type.id}
          type="button"
          onClick={() => onSelect(type.id)}
          className={`w-full text-left ${
            allowWrap ? "px-2.5 sm:px-3 py-2 sm:py-2.5" : "px-3 sm:px-3.5 py-2.5"
          } rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-between gap-1.5 sm:gap-3 min-w-0 border focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            isActive
              ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
              : darkSurface
                ? "bg-slate-950/70 hover:bg-slate-900 text-slate-300 border-slate-800/80 hover:border-slate-700"
                : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
          }`}
          aria-label={`Switch to ${type.name}`}
          aria-pressed={isActive}
        >
          <div className={`flex items-center gap-1.5 sm:gap-2 min-w-0 ${allowWrap ? "" : "truncate"}`}>
            <span className="text-[14px] shrink-0" aria-hidden="true">{type.id === "QR" ? "📱" : "📊"}</span>
            <span className={allowWrap ? "text-[11px] sm:text-xs leading-tight break-words min-w-0" : "truncate"}>
              {type.name.split(" (")[0]}
            </span>
          </div>
          <span
            className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded shrink-0 ${
              isActive
                ? "bg-blue-700 text-blue-100"
                : darkSurface
                  ? "bg-slate-900 text-slate-400"
                  : "bg-slate-200 text-slate-600"
            }`}
          >
            {type.id === "QR" || type.id === "PDF417" || type.id === "DATAMATRIX" || type.id === "AZTEC" ? "2D" : "1D"}
          </span>
        </button>
      );
    });

  // QR Code Drag and Drop Logo handlers
  const handleQRDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOverQR(true);
  };

  const handleQRDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOverQR(false);
  };

  const handleQRDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOverQR(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setQrLogoImage(reader.result);
          showToast("📥 Logo image dropped and applied!");
        }
      };
      reader.readAsDataURL(file);
    } else {
      showToast("❌ Only image files can be dropped here");
    }
  };

  // Camera handler methods
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera access failed:", err);
      showToast("❌ Camera permission denied or not found");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const minDim = Math.min(canvas.width, canvas.height);
        const cropCanvas = document.createElement("canvas");
        cropCanvas.width = 300;
        cropCanvas.height = 300;
        const cropCtx = cropCanvas.getContext("2d");
        if (cropCtx) {
          cropCtx.drawImage(
            canvas,
            (canvas.width - minDim) / 2,
            (canvas.height - minDim) / 2,
            minDim,
            minDim,
            0,
            0,
            300,
            300
          );
          const dataUrl = cropCanvas.toDataURL("image/png");
          setQrLogoImage(dataUrl);
          showToast("📷 Logo captured successfully!");
        }
      }
      stopCamera();
    }
  };

  // Image load helper
  useEffect(() => {
    if (!qrLogoImage) {
      logoImgRef.current = null;
      if (didMountLogoEffectRef.current) {
        generateCode();
      } else {
        didMountLogoEffectRef.current = true;
      }
      return;
    }
    didMountLogoEffectRef.current = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = qrLogoImage;
    img.onload = () => {
      logoImgRef.current = img;
      generateCode();
    };
    img.onerror = () => {
      console.error("Failed to load logo image");
      logoImgRef.current = null;
    };
  }, [qrLogoImage]);

  // Calculator for dynamic scannability score based on error correction, data density, color contrast, and logo size
  const getScannabilityScore = (): { score: number; label: string; color: string; advice: string[] } => {
    let score = 100;
    const advice: string[] = [];

    const getContrastOfColors = (hex1: string, hex2: string): number => {
      const getLuminance = (hex: string): number => {
        const clean = hex.replace("#", "");
        const r = parseInt(clean.substring(0, 2), 16) / 255;
        const g = parseInt(clean.substring(2, 4), 16) / 255;
        const b = parseInt(clean.substring(4, 6), 16) / 255;
        const a = [r, g, b].map((v) => {
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
      };

      try {
        const lum1 = getLuminance(hex1);
        const lum2 = getLuminance(hex2);
        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);
        return (brightest + 0.05) / (darkest + 0.05);
      } catch (e) {
        return 5;
      }
    };

    const contrast = getContrastOfColors(foregroundColor, backgroundColor);
    if (contrast < 2.5) {
      score -= 40;
      advice.push("⚠️ High Risk: Color contrast is too low. Scanner devices will fail to differentiate bars.");
    } else if (contrast < 4.5) {
      score -= 15;
      advice.push("⚠️ Low Contrast: Consider darkening bars or widening background brightness for better speed.");
    } else {
      advice.push("✅ Color Contrast: perfect. Sharp visibility index detected.");
    }

    const len = userInput.length;
    if (len > 120) {
      score -= 20;
      advice.push("⚠️ High Density: Data is very long. QR code modules are extremely small. Increase scale factor.");
    } else if (len > 60) {
      score -= 8;
      advice.push("ℹ️ Medium Density: Data length is moderate. Ensure high scale output during print.");
    } else {
      advice.push("✅ Code Density: Excellent. Short payload guarantees lightning-fast scan parsing.");
    }

    if (qrLogoImage) {
      if (qrErrorCorrectionLevel === "L") {
        score -= 45;
        advice.push("🚨 Critical Logo Threat: Overlapping logo with 'Low (L)' error correction destroys reading blocks! Switch to 'High (H)' levels ASAP.");
      } else if (qrErrorCorrectionLevel === "M") {
        score -= 25;
        advice.push("⚠️ Risky Logo: 'Medium (M)' correction level has low redundancy. Boost to 'High (H)' to secure reading accuracy.");
      } else if (qrErrorCorrectionLevel === "Q") {
        score -= 5;
        advice.push("👍 Good Logo: 'Quartile (Q)' level holds 25% data redundancy, safe for small overlay items.");
      } else {
        advice.push("🌟 Secure Branding: 'High (H)' error correction active. 30% data recovery guarantees scan readability with logo.");
      }

      if (qrLogoSize > 20) {
        score -= 15;
        advice.push("⚠️ Logo Size Alert: Overlay size exceeds 20%. Keep it smaller to secure standard decode speeds.");
      }
    }

    score = Math.max(10, Math.min(100, score));

    let label = "Excellent SCANNABILITY 🌟";
    let color = "text-emerald-500 shadow-emerald-500/15 border-emerald-500/20 bg-emerald-500/5";
    if (score < 55) {
      label = "UN-SCANNABLE / RISKY 🛑";
      color = "text-rose-500 shadow-rose-500/15 border-rose-500/20 bg-rose-500/5";
    } else if (score < 80) {
      label = "MEDIUM SCANNABILITY ⚠️";
      color = "text-amber-500 shadow-amber-500/15 border-amber-500/20 bg-amber-500/5";
    }

    return { score, label, color, advice };
  };

  // Generate a high-resolution composite canvas containing both QR Frame decorations and the QR Canvas itself
  const getCompositeQRCanvas = (): HTMLCanvasElement => {
    const qrCanvas = qrCanvasRef.current;
    if (!qrCanvas) return document.createElement("canvas");

    const width = qrCanvas.width;
    const height = qrCanvas.height;

    const activeStyle = isFrameEnabled ? qrFrameStyle : "none";

    // determine padding layout based on selected frame style and user's padding slider
    let padLeft = Math.max(4, qrFramePadding);
    let padRight = Math.max(4, qrFramePadding);
    let padTop = Math.max(4, qrFramePadding);
    let padBottom = Math.max(4, qrFramePadding);

    if (activeStyle === "classic-scan") {
      padBottom = qrFramePadding + 35;
    } else if (activeStyle === "modern-badge") {
      padTop = qrFramePadding + 20;
      padBottom = qrFramePadding + 20;
    } else if (activeStyle === "gold-foil") {
      padLeft = qrFramePadding + 8;
      padRight = qrFramePadding + 8;
      padTop = qrFramePadding + 8;
      padBottom = qrFramePadding + 28;
    } else if (activeStyle === "circular-ring") {
      padLeft = qrFramePadding + 12;
      padRight = qrFramePadding + 12;
      padTop = qrFramePadding + 12;
      padBottom = qrFramePadding + 28;
    } else if (activeStyle === "double-frame") {
      padLeft = qrFramePadding + 6;
      padRight = qrFramePadding + 6;
      padTop = qrFramePadding + 6;
      padBottom = qrFramePadding + 24;
    } else if (activeStyle === "tech-brackets") {
      padBottom = qrFramePadding + 20;
    } else if (activeStyle === "retro-dashed") {
      padBottom = qrFramePadding + 22;
    }

    const compCanvas = document.createElement("canvas");
    compCanvas.width = width + padLeft + padRight;
    compCanvas.height = height + padTop + padBottom;
    const ctx = compCanvas.getContext("2d");
    if (!ctx) return qrCanvas;

    const frameCol = qrFrameColor || foregroundColor;

    // 1. Fill beautiful background matching user's custom backColor
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, compCanvas.width, compCanvas.height);

    // 2. Draw active frame outline decoration
    if (activeStyle === "classic-scan") {
      ctx.lineWidth = 10;
      ctx.strokeStyle = frameCol;
      ctx.beginPath();
      ctx.roundRect(5, 5, compCanvas.width - 10, compCanvas.height - 10, 20);
      ctx.stroke();

      ctx.fillStyle = frameCol;
      ctx.beginPath();
      ctx.roundRect(15, compCanvas.height - 48, compCanvas.width - 30, 36, 10);
      ctx.fill();

      ctx.fillStyle = backgroundColor;
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 30);

    } else if (activeStyle === "modern-badge") {
      ctx.lineWidth = 6;
      ctx.strokeStyle = frameCol;
      ctx.beginPath();
      ctx.roundRect(6, 6, compCanvas.width - 12, compCanvas.height - 12, [25, 25, 5, 5]);
      ctx.stroke();

      ctx.fillStyle = frameCol + "16";
      ctx.fillRect(15, 12, compCanvas.width - 30, 20);

      ctx.fillStyle = frameCol;
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🔴 INSTANT QR CODE", compCanvas.width / 2, 22);

      ctx.font = "bold 13px monospace";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 20);

    } else if (activeStyle === "gold-foil") {
      const grad = ctx.createLinearGradient(0, 0, compCanvas.width, compCanvas.height);
      grad.addColorStop(0, "#BF953F");
      grad.addColorStop(0.25, "#FCF6BA");
      grad.addColorStop(0.5, "#B38728");
      grad.addColorStop(0.75, "#FBF5B7");
      grad.addColorStop(1, "#AA771C");

      ctx.lineWidth = 10;
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.roundRect(8, 8, compCanvas.width - 16, compCanvas.height - 16, 16);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#D4AF37";
      ctx.beginPath();
      ctx.roundRect(16, 16, compCanvas.width - 32, compCanvas.height - 32, 10);
      ctx.stroke();

      ctx.fillStyle = "#8B6508";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 22);

    } else if (activeStyle === "circular-ring") {
      const centerX = compCanvas.width / 2;
      const centerY = (compCanvas.height - 20) / 2;
      const ringRadius = Math.min(compCanvas.width, compCanvas.height) / 2 - 8;

      ctx.lineWidth = 8;
      ctx.strokeStyle = frameCol;
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = frameCol + "66";
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius - 6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = frameCol;
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 20);

    } else if (activeStyle === "double-frame") {
      ctx.lineWidth = 6;
      ctx.strokeStyle = frameCol;
      ctx.beginPath();
      ctx.roundRect(6, 6, compCanvas.width - 12, compCanvas.height - 12, 14);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = frameCol;
      ctx.beginPath();
      ctx.roundRect(14, 14, compCanvas.width - 28, compCanvas.height - 28, 8);
      ctx.stroke();

      ctx.fillStyle = frameCol;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 18);

    } else if (activeStyle === "tech-brackets") {
      ctx.lineWidth = 3;
      ctx.strokeStyle = frameCol;
      const cr = 20;
      const offset = 8;

      ctx.beginPath();
      ctx.moveTo(offset, offset + cr);
      ctx.lineTo(offset, offset);
      ctx.lineTo(offset + cr, offset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(compCanvas.width - offset, offset + cr);
      ctx.lineTo(compCanvas.width - offset, offset);
      ctx.lineTo(compCanvas.width - offset - cr, offset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(offset, compCanvas.height - offset - cr);
      ctx.lineTo(offset, compCanvas.height - offset);
      ctx.lineTo(offset + cr, compCanvas.height - offset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(compCanvas.width - offset, compCanvas.height - offset - cr);
      ctx.lineTo(compCanvas.width - offset, compCanvas.height - offset);
      ctx.lineTo(compCanvas.width - offset - cr, compCanvas.height - offset);
      ctx.stroke();

      ctx.fillStyle = frameCol;
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText.toUpperCase() || "SCAN ME", compCanvas.width / 2, compCanvas.height - 20);

    } else if (activeStyle === "retro-dashed") {
      ctx.lineWidth = 6;
      ctx.strokeStyle = frameCol;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.roundRect(8, 8, compCanvas.width - 16, compCanvas.height - 16, 12);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = frameCol;
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(qrFrameText || "SCAN ME", compCanvas.width / 2, compCanvas.height - 22);
    }

    ctx.drawImage(qrCanvas, padLeft, padTop);

    return compCanvas;
  };

  const getSelectedCanvas = (forExport: boolean = false): HTMLCanvasElement | null => {
    let baseCanvas: HTMLCanvasElement | null = null;
    if (currentType === "QR") {
      if (forExport && isFrameEnabled && qrFrameStyle !== "none") {
        baseCanvas = getCompositeQRCanvas();
      } else {
        baseCanvas = qrCanvasRef.current;
      }
    } else {
      baseCanvas = barcodeCanvasRef.current;
    }

    const trimmedTag = customLabelTag.trim();
    if (!baseCanvas || !forExport || !trimmedTag) {
      return baseCanvas;
    }

    const outCanvas = document.createElement("canvas");
    const fontSize = Math.max(12, Math.min(18, Math.round(baseCanvas.width * 0.042)));
    const stripHeight = fontSize + 22;
    outCanvas.width = baseCanvas.width;
    outCanvas.height = baseCanvas.height + stripHeight;

    const ctx = outCanvas.getContext("2d");
    if (!ctx) return baseCanvas;

    ctx.fillStyle = backgroundColor || "#ffffff";
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    ctx.drawImage(baseCanvas, 0, 0);

    ctx.strokeStyle = (foregroundColor || "#0f172a") + "26";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(12, baseCanvas.height + 2);
    ctx.lineTo(outCanvas.width - 12, baseCanvas.height + 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = foregroundColor || "#0f172a";
    ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(trimmedTag, outCanvas.width / 2, baseCanvas.height + stripHeight / 2 + 2, outCanvas.width - 20);

    return outCanvas;
  };

  const generateCode = () => {
    setIsLoading(true);
    setDidAutoFormat(false);
    setFormatError(false);

    // IST Midnight reset check
    isISTMidnightResetNeeded("last_ist_daily_reset");

    // Rate Limiter Throttle (10 req/min)
    const rate = checkRateLimit(10);
    if (!rate.allowed) {
      console.warn(`[Throttle Guard]: Rate limit reached. Backoff for ${rate.retryAfterSec}s`);
    }

    // Quarantine security check to prevent script injection & XSS
    const quarantine = quarantineInput(userInput.trim());
    if (!quarantine.safe) {
      console.warn("[Quarantine Guard Alert]: Blocked malicious pattern:", quarantine.violation);
    }

    let rawData = quarantine.sanitized;

    // Track real generation count & consent-gated GA4 event
    try {
      const currentGen = parseInt(localStorage.getItem("barcoderProGenCount") || "0", 10);
      localStorage.setItem("barcoderProGenCount", (currentGen + 1).toString());
    } catch {}
    recordBarcodeGeneration(currentType);

    if (rawData === "") {
      // Fallback seeds when input is blank
      rawData = getDefaultSeedForFormat(currentType);
    }

    // Apply strict whitelist input sanitization to neutralize any potential script/XSS injection
    const { sanitized: safeBarcodeData, isSafe: isInputSafe, threatDetected: threatWarn } = sanitizeBarcodeInput(rawData, currentType);
    if (!isInputSafe && threatWarn) {
      console.warn(`[Barcoder Pro Sanitizer Security Block]: ${threatWarn}`);
    }
    let processedData = safeBarcodeData;
    let didFormat = false;

    // Numerical-only formatting rules
    if (["EAN13", "EAN8", "UPC", "UPCE", "ITF", "MSI", "PHARMACODE", "POSTNET"].includes(currentType)) {
      processedData = processedData.replace(/\D/g, '');
      if (processedData === "") {
        if (currentType === "EAN13") processedData = "978020137962";
        else if (currentType === "EAN8") processedData = "5512345";
        else if (currentType === "UPC") processedData = "01234567890";
        else if (currentType === "UPCE") processedData = "0123456";
        else if (currentType === "ITF") processedData = "12345678";
        else if (currentType === "MSI") processedData = "1234567";
        else if (currentType === "PHARMACODE") processedData = "12345";
        else if (currentType === "POSTNET") processedData = "12345";
        didFormat = true;
      }
      if (currentType === "EAN13" && processedData.length !== 12 && processedData.length !== 13) {
        processedData = processedData.substring(0, 12).padStart(12, '0');
        didFormat = true;
      }
      if (currentType === "EAN8" && processedData.length !== 7 && processedData.length !== 8) {
        processedData = processedData.substring(0, 7).padStart(7, '0');
        didFormat = true;
      }
      if (currentType === "UPC" && processedData.length !== 11 && processedData.length !== 12) {
        processedData = processedData.substring(0, 11).padStart(11, '0');
        didFormat = true;
      }
      if (currentType === "UPCE" && processedData.length !== 6 && processedData.length !== 7 && processedData.length !== 8) {
        processedData = processedData.substring(0, 6).padStart(6, '0');
        didFormat = true;
      }
      if (currentType === "ITF" && processedData.length % 2 !== 0) {
        processedData = "0" + processedData;
        didFormat = true;
      }
      if (didFormat) {
        setUserInput(processedData);
        setDidAutoFormat(true);
      }
    } else if (currentType === "CODE39" || currentType === "CODE93") {
      let cleaned = processedData.toUpperCase().replace(/[^A-Z0-9\-\.\$\/\+%\s]/g, "");
      if (cleaned === "") cleaned = currentType === "CODE39" ? "PRO-CODE-39" : "CODE93-SPEC";
      if (cleaned !== processedData) {
        processedData = cleaned;
        setUserInput(cleaned);
        setDidAutoFormat(true);
      }
    } else if (currentType === "CODABAR") {
      let cleaned = processedData.toUpperCase().replace(/[^A-D0-9\-\$\:\/\.\+]/g, "");
      if (cleaned === "") cleaned = "A123456B";
      if (cleaned !== processedData) {
        processedData = cleaned;
        setUserInput(cleaned);
        setDidAutoFormat(true);
      }
    } else if (processedData.trim() === "") {
      processedData = getDefaultSeedForFormat(currentType);
    }

    if (renderTimeoutRef.current !== null) {
      window.clearTimeout(renderTimeoutRef.current);
    }
    const renderSeq = ++renderSeqRef.current;

    // Trigger asynchronous canvas renders
    setIsPreviewAnimating(false);
    renderTimeoutRef.current = window.setTimeout(() => {
      renderTimeoutRef.current = null;
      if (renderSeq !== renderSeqRef.current) return;
      try {
        const barcodeCanvas = barcodeCanvasRef.current;
        const qrCanvas = qrCanvasRef.current;

        if (currentType === "QR") {
          if (qrCanvas) {
            // Determine optimal display QR width that never overflows the container
            // On mobile viewports, let it perfectly fill the container (minus a subtle padding) to prevent horizontal overflow.
            const isMobileViewport = qrContainerWidth < 640;
            const targetQrWidth = isCustomDimensionsActive
              ? (isMobileViewport ? Math.min(customWidthPx, Math.max(120, qrContainerWidth - 24)) : customWidthPx)
              : isMobileViewport
                ? Math.max(120, qrContainerWidth - 24)
                : Math.min(Math.round(responsiveQrWidth * scaleFactor), Math.max(120, qrContainerWidth - 32));

            renderQRCode(qrCanvas, processedData, {
              width: Number.isFinite(targetQrWidth) ? targetQrWidth : 220,
              margin: 2,
              errorCorrectionLevel: qrErrorCorrectionLevel,
              color: {
                dark: foregroundColor,
                light: backgroundColor
              }
            }).then(() => {
              if (renderSeq !== renderSeqRef.current) return;
              setFormatError(false);
              if (logoImgRef.current) {
                const ctx = qrCanvas.getContext("2d");
                if (ctx) {
                  const size = qrCanvas.width;
                  const logoWidth = size * (qrLogoSize / 100);
                  const logoHeight = logoWidth;
                  const x = (size - logoWidth) / 2;
                  const y = (size - logoHeight) / 2;

                  // Clean backing background gap with a gorgeous rounded card/circle mask
                  ctx.fillStyle = backgroundColor;
                  const radius = Math.max(3, logoWidth * 0.15); // rounded corner radius
                  const pad = 4; // padding around the logo
                  const bx = x - pad;
                  const by = y - pad;
                  const bw = logoWidth + pad * 2;
                  const bh = logoHeight + pad * 2;
                  
                  ctx.beginPath();
                  ctx.moveTo(bx + radius, by);
                  ctx.lineTo(bx + bw - radius, by);
                  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + radius);
                  ctx.lineTo(bx + bw, by + bh - radius);
                  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - radius, by + bh);
                  ctx.lineTo(bx + radius, by + bh);
                  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - radius);
                  ctx.lineTo(bx, by + radius);
                  ctx.quadraticCurveTo(bx, by, bx + radius, by);
                  ctx.closePath();
                  ctx.fill();

                  // Subtle outline border around backing card
                  ctx.strokeStyle = foregroundColor + "33"; // subtle 20% opacity border
                  ctx.lineWidth = 1.5;
                  ctx.stroke();

                  // Draw image of logo centered
                  ctx.drawImage(logoImgRef.current, x, y, logoWidth, logoHeight);
                }
              }
            }).catch((error) => {
              if (renderSeq !== renderSeqRef.current) return;
              console.error("QR Code rendering error:", error);
              setFormatError(true);
            });
          }
        } else if (["PDF417", "DATAMATRIX", "AZTEC", "CODE93", "UPCE", "PHARMACODE", "CODABAR", "GS1_128", "ISBN", "POSTNET"].includes(currentType)) {
          if (barcodeCanvas) {
            const bcid = getBcidForType(currentType);
            const safeWrapperW = Number.isFinite(wrapperWidth) && wrapperWidth > 80 ? wrapperWidth : 400;
            const maxAllowedScale = Math.max(1, Math.floor((safeWrapperW - 32) / 80));
            const finalBwipScale = isCustomDimensionsActive
              ? Math.min(Math.max(1, Math.round(customWidthPx / 120)), maxAllowedScale)
              : Math.min(scaleFactor, maxAllowedScale);

            renderBwipJs(barcodeCanvas, {
              bcid: bcid,
              text: processedData,
              scale: Number.isFinite(finalBwipScale) ? finalBwipScale : 2,
              height: isCustomDimensionsActive ? Math.max(15, Math.round(customHeightPx / 8)) : undefined,
              includetext: displayValue,
              textxalign: 'center',
              barcolor: foregroundColor.replace('#', ''),
              backgroundcolor: backgroundColor.replace('#', '')
            }).then(() => {
              if (renderSeq !== renderSeqRef.current) return;
              setFormatError(false);
            }).catch((err) => {
              if (renderSeq !== renderSeqRef.current) return;
              console.warn("bwipjs rendering error fallback:", err);
              renderJsBarcode(barcodeCanvas, processedData, {
                format: "CODE128",
                lineColor: foregroundColor,
                width: isCustomDimensionsActive ? Math.max(0.6, (customWidthPx - 40) / 100) : 1.2 * scaleFactor,
                height: isCustomDimensionsActive ? Math.max(25, customHeightPx - 25) : Math.round(40 * scaleFactor + 5),
                displayValue: displayValue,
                fontSize: isCustomDimensionsActive ? Math.max(9, Math.round(customHeightPx * 0.16)) : Math.round(7 * scaleFactor),
                margin: isCustomDimensionsActive ? Math.min(15, Math.round(customHeightPx * 0.06)) : Math.round(6 * scaleFactor),
                background: backgroundColor
              }).then(() => {
                if (renderSeq !== renderSeqRef.current) return;
                setFormatError(false);
              }).catch(() => {
                if (renderSeq !== renderSeqRef.current) return;
                setFormatError(true);
              });
            });
          }
        } else {
          if (barcodeCanvas) {
            try {
              // Calculate estimated modules for dynamic native bar sizing
              let estimatedModules = 95; // Default for EAN13
              if (currentType === "CODE128") {
                estimatedModules = processedData.length * 11 + 35;
              } else if (currentType === "CODE39") {
                estimatedModules = processedData.length * 16 + 20;
              } else if (currentType === "EAN8") {
                estimatedModules = 67;
              } else if (currentType === "UPC") {
                estimatedModules = 95;
              } else if (currentType === "ITF") {
                estimatedModules = processedData.length * 10 + 20;
              } else if (currentType === "MSI") {
                estimatedModules = processedData.length * 12 + 20;
              }

              const safeWrapperW = Number.isFinite(wrapperWidth) && wrapperWidth > 80 ? wrapperWidth : 400;
              const safeScale = Number.isFinite(scaleFactor) && scaleFactor > 0 ? scaleFactor : 2;

              // We want: (estimatedModules * finalBarWidth) + padding < wrapperWidth
              const maxAllowedBarWidth = Math.max(0.8, (safeWrapperW - 40) / (estimatedModules || 95));
              // Clamp final bar width to standard values so it remains sharp and easy to scan
              const rawBarWidth = isCustomDimensionsActive
                ? Math.min(Math.max(0.6, (customWidthPx - 40) / (estimatedModules || 95)), maxAllowedBarWidth)
                : Math.min(1.15 * safeScale, maxAllowedBarWidth);
              const finalBarWidth = Number.isFinite(rawBarWidth) ? rawBarWidth : 1.5;

              const rawHeight = isCustomDimensionsActive
                ? Math.max(25, customHeightPx - (displayValue ? 28 : 10))
                : Math.min(120, Math.round(40 * safeScale + 5));
              const finalHeight = Number.isFinite(rawHeight) ? rawHeight : 85;

              const rawFontSize = isCustomDimensionsActive
                ? Math.max(9, Math.min(18, Math.round(customHeightPx * 0.16)))
                : Math.min(15, Math.round(7 * safeScale));
              const finalFontSize = Number.isFinite(rawFontSize) ? rawFontSize : 14;

              const rawMargin = isCustomDimensionsActive
                ? Math.min(15, Math.max(4, Math.round(customHeightPx * 0.06)))
                : Math.min(20, Math.round(6 * safeScale));
              const finalMargin = Number.isFinite(rawMargin) ? rawMargin : 12;

              renderJsBarcode(barcodeCanvas, processedData, {
                format: currentType === "MSI" ? "MSI" : currentType,
                lineColor: foregroundColor,
                width: finalBarWidth,
                height: finalHeight,
                displayValue: displayValue,
                fontSize: finalFontSize,
                margin: finalMargin,
                background: backgroundColor
              }).then(() => {
                if (renderSeq !== renderSeqRef.current) return;
                setFormatError(false);
              }).catch((err) => {
                if (renderSeq !== renderSeqRef.current) return;
                console.warn("JsBarcode rendering error fallback:", err);
                renderBwipJs(barcodeCanvas, {
                  bcid: getBcidForType(currentType),
                  text: processedData,
                  scale: Math.min(safeScale, 2),
                  includetext: displayValue,
                  textxalign: 'center',
                  barcolor: foregroundColor.replace('#', ''),
                  backgroundcolor: backgroundColor.replace('#', '')
                }).then(() => {
                  if (renderSeq !== renderSeqRef.current) return;
                  setFormatError(false);
                }).catch(() => {
                  if (renderSeq !== renderSeqRef.current) return;
                  setFormatError(true);
                });
              });
            } catch (err) {
              if (renderSeq !== renderSeqRef.current) return;
              console.warn("JsBarcode sync error:", err);
            }
          }
        }
        setIsLoading(false);
        requestAnimationFrame(() => setIsPreviewAnimating(true));
      } catch (err) {
        if (renderSeq !== renderSeqRef.current) return;
        console.error("Barcode generation structure match error:", err);
        setFormatError(true);
        setIsLoading(false);
      }
    }, 80);
  };

  const getSelectedTypeName = () => {
    const config = BARCODE_TYPES.find(t => t.id === currentType);
    return config ? config.name : "Code 128 (Standard)";
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  };

  // Detect referral invite from URL (?ref=BP-XXXX&utm_source=referral):
  // - Valid code only (/^[A-Za-z0-9_-]{4,24}$/), ignore invalid & self-referrals
  // - Track First-Touch (30-day TTL) separately from Last-Touch in localStorage
  // - Clean URL params after capture; fire analytics only if consented; zero fake rewards/messages
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const hasRef = urlParams.has("ref");
      const rawRefParam = (urlParams.get("ref") || "").trim();
      const isValidRef = /^[A-Za-z0-9_-]{4,24}$/.test(rawRefParam);

      if (hasRef || urlParams.get("utm_source") === "referral") {
        urlParams.delete("ref");
        if (urlParams.get("utm_source") === "referral") {
          urlParams.delete("utm_source");
        }
        const remaining = urlParams.toString();
        const cleanUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ""}${window.location.hash}`;
        window.history.replaceState(null, "", cleanUrl);
      }

      if (!isValidRef) return;

      let ownCode = referralState.referralCode;
      try {
        const savedRefRaw = localStorage.getItem("barcoder_referral_state");
        if (savedRefRaw) {
          const parsedOwn = JSON.parse(savedRefRaw) as { referralCode?: string };
          if (parsedOwn.referralCode) ownCode = parsedOwn.referralCode;
        }
      } catch {}

      if (ownCode && rawRefParam.toUpperCase() === ownCode.toUpperCase()) {
        return; // Ignore self-referral cleanly
      }

      const now = Date.now();
      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      let firstTouchCode = rawRefParam;

      try {
        const existingFirstRaw = localStorage.getItem("barcoder_ref_first_touch");
        if (existingFirstRaw) {
          const parsedFirst = JSON.parse(existingFirstRaw) as { code?: string; expiresAt?: number };
          if (parsedFirst.code && typeof parsedFirst.expiresAt === "number" && parsedFirst.expiresAt > now) {
            firstTouchCode = parsedFirst.code;
          } else {
            localStorage.setItem("barcoder_ref_first_touch", JSON.stringify({ code: rawRefParam, ts: now, expiresAt: now + THIRTY_DAYS_MS }));
          }
        } else {
          localStorage.setItem("barcoder_ref_first_touch", JSON.stringify({ code: rawRefParam, ts: now, expiresAt: now + THIRTY_DAYS_MS }));
        }

        localStorage.setItem("barcoder_ref_last_touch", JSON.stringify({ code: rawRefParam, ts: now }));
        localStorage.setItem("barcoder_referred_by", firstTouchCode);
      } catch {}

      setReferralState(prev => ({
        ...prev,
        referredBy: firstTouchCode,
      }));

      try {
        const consentRaw = localStorage.getItem("cookie_consent_preferences");
        if (consentRaw) {
          const parsedConsent = JSON.parse(consentRaw) as { analytics?: boolean };
          if (parsedConsent.analytics === true) {
            trackAppEvent("referral_landing", { attribution: "recorded" });
          }
        }
      } catch {}
    } catch {}
  }, []);

  const resolveSanitizedPayloadForExport = (): string => {
    const quarantine = quarantineInput(userInput.trim());
    let rawData = quarantine.sanitized;

    if (rawData === "") {
      rawData = getDefaultSeedForFormat(currentType);
    }

    const { sanitized } = sanitizeBarcodeInput(rawData, currentType);
    let processed = sanitized;
    if (["EAN13", "EAN8", "UPC", "UPCE", "ITF", "MSI", "PHARMACODE", "POSTNET"].includes(currentType)) {
      processed = processed.replace(/\D/g, "");
      if (currentType === "EAN13" && processed.length !== 12 && processed.length !== 13) {
        processed = processed.substring(0, 12).padStart(12, "0");
      } else if (currentType === "EAN8" && processed.length !== 7 && processed.length !== 8) {
        processed = processed.substring(0, 7).padStart(7, "0");
      } else if (currentType === "UPC" && processed.length !== 11 && processed.length !== 12) {
        processed = processed.substring(0, 11).padStart(11, "0");
      } else if (currentType === "UPCE" && processed.length !== 6 && processed.length !== 7 && processed.length !== 8) {
        processed = processed.substring(0, 6).padStart(6, "0");
      } else if (currentType === "ITF" && processed.length % 2 !== 0) {
        processed = "0" + processed;
      }
    } else if (currentType === "CODE39" || currentType === "CODE93") {
      processed = processed.toUpperCase().replace(/[^A-Z0-9\-\.\$\/\+%\s]/g, "") || (currentType === "CODE39" ? "PRO-CODE-39" : "CODE93-SPEC");
    } else if (currentType === "CODABAR") {
      processed = processed.toUpperCase().replace(/[^A-D0-9\-\$\:\/\.\+]/g, "") || "A123456B";
    }
    return processed;
  };

  const buildTrueVectorSVG = async (
    fallbackCanvas: HTMLCanvasElement,
    skipCustomTag = false
  ): Promise<string> => {
    const processedData = resolveSanitizedPayloadForExport();
    try {
      let svgMarkup = "";

      if (currentType === "QR") {
        svgMarkup = await renderQRCodeSVG(processedData, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: qrErrorCorrectionLevel,
          color: {
            dark: foregroundColor,
            light: backgroundColor,
          },
        });

        if (qrLogoImage) {
          try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(svgMarkup, "image/svg+xml");
            const svg = doc.documentElement;
            const vb = (svg.getAttribute("viewBox") || "0 0 320 320").split(/[\s,]+/).map(Number);
            const vbW = vb[2] || 320;
            const vbH = vb[3] || 320;
            const logoW = vbW * (qrLogoSize / 100);
            const logoH = logoW;
            const x = (vbW - logoW) / 2;
            const y = (vbH - logoH) / 2;
            const pad = Math.max(1.5, vbW * 0.015);
            const ns = "http://www.w3.org/2000/svg";

            const maskRect = doc.createElementNS(ns, "rect");
            maskRect.setAttribute("x", String(x - pad));
            maskRect.setAttribute("y", String(y - pad));
            maskRect.setAttribute("width", String(logoW + pad * 2));
            maskRect.setAttribute("height", String(logoH + pad * 2));
            maskRect.setAttribute("rx", String(Math.max(2, logoW * 0.14)));
            maskRect.setAttribute("fill", backgroundColor || "#ffffff");
            maskRect.setAttribute("stroke", foregroundColor || "#000000");
            maskRect.setAttribute("stroke-opacity", "0.2");
            maskRect.setAttribute("stroke-width", "0.6");
            svg.appendChild(maskRect);

            const logoEl = doc.createElementNS(ns, "image");
            logoEl.setAttribute("x", String(x));
            logoEl.setAttribute("y", String(y));
            logoEl.setAttribute("width", String(logoW));
            logoEl.setAttribute("height", String(logoH));
            logoEl.setAttribute("href", qrLogoImage);
            svg.appendChild(logoEl);

            svgMarkup = new XMLSerializer().serializeToString(svg);
          } catch {}
        }
      } else if (["PDF417", "DATAMATRIX", "AZTEC", "CODE93", "UPCE", "PHARMACODE", "CODABAR", "GS1_128", "ISBN", "POSTNET"].includes(currentType)) {
        try {
          svgMarkup = await renderBwipJsSVG({
            bcid: getBcidForType(currentType),
            text: processedData,
            scale: Math.max(2, scaleFactor),
            includetext: displayValue,
            textxalign: "center",
            barcolor: foregroundColor.replace("#", ""),
            backgroundcolor: backgroundColor.replace("#", ""),
          });
        } catch {
          svgMarkup = await renderJsBarcodeSVG(processedData, {
            format: "CODE128",
            lineColor: foregroundColor,
            width: Math.max(1.5, scaleFactor),
            height: Math.max(50, Math.round(40 * scaleFactor + 5)),
            displayValue,
            fontSize: Math.max(11, Math.round(7 * scaleFactor)),
            margin: Math.max(8, Math.round(6 * scaleFactor)),
            background: backgroundColor,
          });
        }
      } else {
        svgMarkup = await renderJsBarcodeSVG(processedData, {
          format: currentType === "MSI" ? "MSI" : currentType,
          lineColor: foregroundColor,
          width: Math.max(1.5, scaleFactor),
          height: Math.max(50, Math.round(40 * scaleFactor + 5)),
          displayValue,
          fontSize: Math.max(11, Math.round(7 * scaleFactor)),
          margin: Math.max(8, Math.round(6 * scaleFactor)),
          background: backgroundColor,
        });
      }

      if (svgMarkup) {
        return skipCustomTag
          ? svgMarkup
          : appendVectorTagToSvg(svgMarkup, customLabelTag, foregroundColor, backgroundColor);
      }
    } catch (err) {
      console.warn("True vector SVG engine fallback:", err);
    }

    const imgData = fallbackCanvas.toDataURL("image/png");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${fallbackCanvas.width}" height="${fallbackCanvas.height}" viewBox="0 0 ${fallbackCanvas.width} ${fallbackCanvas.height}">
  <image width="100%" height="100%" href="${imgData}" />
</svg>`;
  };

  const handleDownload = async (format: "png" | "svg" | "pdf" = downloadFormat) => {
    const canvas = getSelectedCanvas(true);
    let imgData: string | null = null;
    if (canvas) {
      imgData = canvas.toDataURL("image/png");
    }

    if (imgData && canvas) {
      const slicedInput = userInput.slice(0, 15).replace(/[^a-zA-Z0-9]/g, "_") || "barcode";
      const filename = `BarcoderPro_${currentType}_${slicedInput}`;

      // Increment realSearchCount for MILLION LOOP habit engine
      setRealSearchCount((prev) => prev + 1);

      if (format === "png") {
        const a = document.createElement("a");
        a.download = `${filename}.png`;
        a.href = imgData;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        trackAppEvent("barcode_downloaded", { format: "png", symbology: currentType });
        showToast("✅ Downloaded PNG!");
        setLastDownloadedFormat("png");
      } else if (format === "svg") {
        const svgContent = await buildTrueVectorSVG(canvas);
        const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = `${filename}.svg`;
        a.href = url;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        trackAppEvent("barcode_downloaded", { format: "svg", symbology: currentType });
        showToast("✅ Downloaded True Vector SVG!");
        setLastDownloadedFormat("svg");
      } else if (format === "pdf") {
        try {
          const JsPdfClass = await getJsPDF();
          const pdf = new JsPdfClass({
            orientation: canvas.width > canvas.height ? "landscape" : "portrait",
            unit: "px",
            format: [canvas.width + 40, canvas.height + 40]
          });
          pdf.addImage(imgData, "PNG", 20, 20, canvas.width, canvas.height);
          pdf.save(`${filename}.pdf`);
          trackAppEvent("barcode_downloaded", { format: "pdf", symbology: currentType });
          showToast("✅ Downloaded PDF!");
          setLastDownloadedFormat("pdf");
        } catch (err) {
          console.error("PDF generation failed:", err);
          showToast("❌ PDF Generation Failed");
        }
      }
    } else {
      showToast("❌ Generate a valid code first.");
    }
  };

  const getRelatedFormatSuggestion = (type: string): { id: string; label: string } => {
    if (type === "QR") return { id: "CODE128", label: "Try Code 128 SKU" };
    if (type === "EAN13" || type === "UPC") return { id: "GS1_128", label: "Try GS1-128 Carton" };
    if (type === "GS1_128") return { id: "EAN13", label: "Try EAN-13 Retail" };
    if (type === "CODE128") return { id: "QR", label: "Try QR Code" };
    return { id: "CODE128", label: "Try Code 128" };
  };

  const renderPostDownloadNextSteps = () => {
    if (!lastDownloadedFormat) return null;
    const related = getRelatedFormatSuggestion(currentType);
    return (
      <div
        role="region"
        aria-label="Next step tools after download"
        className={`rounded-xl border p-2.5 sm:p-3 text-left transition-all min-w-0 max-w-full overflow-hidden ${
          isDarkMode
            ? "bg-slate-900/90 border-emerald-500/30 text-slate-200"
            : "bg-emerald-50/70 border-emerald-300 text-slate-800"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
            ✓ {lastDownloadedFormat.toUpperCase()} Ready — Next Tools
          </span>
          <button
            type="button"
            onClick={() => setLastDownloadedFormat(null)}
            aria-label="Dismiss next steps"
            title="Dismiss suggestions"
            className={`min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer shrink-0 ${
              isDarkMode ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-500 hover:text-slate-900 hover:bg-emerald-100"
            }`}
          >
            ✕
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              trackAppEvent("related_tool_clicked", {
                tool: "related_format",
                target_symbology: related.id,
                from_symbology: currentType,
              });
              selectType(related.id);
              setLastDownloadedFormat(null);
            }}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-blue-300 hover:bg-slate-700" : "bg-white border-slate-300 text-blue-700 hover:bg-slate-100"
            }`}
          >
            🔄 {related.label}
          </button>
          <button
            type="button"
            onClick={() => {
              trackAppEvent("related_tool_clicked", {
                tool: "print_a4_label",
                from_symbology: currentType,
              });
              setIsPrintPreviewOpen(true);
            }}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-emerald-300 hover:bg-slate-700" : "bg-white border-slate-300 text-emerald-700 hover:bg-slate-100"
            }`}
          >
            🖨️ Print A4 Label
          </button>
          <button
            type="button"
            onClick={() => {
              trackAppEvent("related_tool_clicked", {
                tool: "bulk_batch",
                from_symbology: currentType,
              });
              navigate("/bulk-barcode-generator");
            }}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700" : "bg-white border-slate-300 text-amber-800 hover:bg-slate-100"
            }`}
          >
            📦 Bulk Batch
          </button>
          <button
            type="button"
            onClick={() => {
              trackAppEvent("related_tool_clicked", {
                tool: "verify_scan",
                from_symbology: currentType,
              });
              navigate("/barcode-scanner");
            }}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-purple-300 hover:bg-slate-700" : "bg-white border-slate-300 text-purple-700 hover:bg-slate-100"
            }`}
          >
            📷 Verify Scan
          </button>
        </div>
      </div>
    );
  };

  const handleCopy = async (explicitMode?: "png" | "svg") => {
    const canvas = getSelectedCanvas(true);
    let imgData: string | null = null;
    if (canvas) {
      imgData = canvas.toDataURL("image/png");
    }

    if (!imgData || !canvas) {
      showToast("⚠️ Please generate a valid, readable code first.");
      return;
    }

    const mode: "png" | "svg" = explicitMode || (downloadFormat === "svg" ? "svg" : "png");
    const previewLabel = (userInput || "Barcode").trim().slice(0, 32);

    if (mode === "svg") {
      const svgContent = await buildTrueVectorSVG(canvas);
      navigator.clipboard
        .writeText(svgContent)
        .then(() => {
          setClipboardBadgeEvent({
            format: "SVG",
            barcodeType: currentType,
            payloadPreview: previewLabel,
            timestamp: Date.now(),
          });
          showToast("✅ Copied True Vector SVG markup to clipboard!");
        })
        .catch(() => {
          showToast("❌ Clipboard write failed. Try Download SVG instead.");
        });
      return;
    }

    fetch(imgData)
      .then((res) => res.blob())
      .then((blob) => {
        navigator.clipboard
          .write([new ClipboardItem({ "image/png": blob })])
          .then(() => {
            setClipboardBadgeEvent({
              format: "PNG",
              barcodeType: currentType,
              payloadPreview: previewLabel,
              timestamp: Date.now(),
            });
            showToast("✅ Copied PNG image to clipboard!");
          })
          .catch(() => {
            showToast("❌ Clipboard write failed. Try Download instead.");
          });
      })
      .catch(() => {
        showToast("❌ Clipboard write failed. Try Download instead.");
      });
  };

  const handlePrint = () => {
    const canvas = getSelectedCanvas(true);
    let imgData: string | null = null;
    if (canvas) {
      imgData = canvas.toDataURL("image/png");
    }

    if (!imgData) {
      showToast("⚠️ Please generate a valid, readable code first.");
      return;
    }

    // Creates an isolated frame container to avoid styling contamination and preserve crisp image rendering
    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.width = "0px";
    iframe.style.height = "0px";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow?.document || iframe.contentDocument;
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Print Barcoder Pro - ${currentType}</title>
          <style>
            @page {
              size: auto;
              margin: 15mm;
            }
            body {
              margin: 0;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              background-color: #ffffff;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            .print-badge {
              border: 2px solid #000000;
              padding: 25px;
              border-radius: 12px;
              background: #ffffff;
              display: inline-block;
              box-shadow: 0 4px 6px rgba(0,0,0,0.05);
              text-align: center;
            }
            img {
              max-height: 50vh;
              max-width: 85vw;
              object-fit: contain;
              image-rendering: -webkit-optimize-contrast;
              image-rendering: crisp-edges;
              image-rendering: pixelated;
            }
            .custom-label-tag {
              margin-top: 12px;
              padding-top: 10px;
              border-top: 1px dashed #cbd5e1;
              font-weight: 800;
              font-size: 15px;
              color: #0f172a;
              letter-spacing: 0.04em;
              word-break: break-word;
            }
            .meta-info {
              margin-top: 12px;
              font-weight: bold;
              font-size: 13px;
              color: #334155;
              letter-spacing: 0.08em;
              text-transform: uppercase;
            }
            .watermark {
              margin-top: 8px;
              font-size: 8px;
              color: #94a3b8;
              font-weight: 500;
              letter-spacing: 0.05em;
            }
          </style>
        </head>
        <body>
          <div class="print-badge">
            <img src="${imgData}" alt="Crisp Barcode Label"/>
            ${customLabelTag.trim() ? `<div class="custom-label-tag">${customLabelTag.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")}</div>` : ""}
            <div class="meta-info">${getSelectedTypeName()} : ${userInput.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")}</div>
            <div class="watermark">Printed with Barcoder Pro</div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
                // Destroys print container safely following rendering
                setTimeout(() => {
                  window.parent.document.body.removeChild(window.frameElement);
                }, 1000);
              }, 300);
            };
          </script>
        </body>
        </html>
      `);
      iframeDoc.close();
      showToast("🖨️ Launching Print Layout...");
    } else {
      showToast("❌ Unable to initialize print document.");
    }
  };

  // Star Click Event handler 
  const handleStarRatingClick = (rateVal: number) => {
    setSelectedRating(rateVal);
    setReviewMessage(`You rated ${rateVal} stars. Click "Submit Your Review" to save! ⭐`);
    setMessageColor("text-yellow-500 font-bold");
  };

  const handleReviewSubmit = () => {
    if (selectedRating === 0) {
      setReviewMessage("⚠️ Please select a star rating first!");
      setMessageColor("text-red-500 font-bold");
      setTimeout(() => {
        setReviewMessage("Tap a star to rate Barcoder Pro");
        setMessageColor(isDarkMode ? "text-slate-400" : "text-slate-600");
      }, 2000);
      return;
    }

    const totalRatingsSum = (avgRating * reviewCount) + selectedRating;
    const newCount = reviewCount + 1;
    const newAvg = totalRatingsSum / newCount;

    setReviewCount(newCount);
    setAvgRating(newAvg);

    try {
      localStorage.setItem("barcoderProAvgRating", newAvg.toFixed(2));
      localStorage.setItem("barcoderProReviewCount", newCount.toString());
    } catch (e) {}

    setReviewMessage(`✅ Thank you for your ${selectedRating}-star review! Your feedback helps us improve. 🌟`);
    setMessageColor("text-emerald-500 font-bold");

    setSelectedRating(0);
    setHoverRating(0);

    setTimeout(() => {
      setReviewMessage("Tap a star to rate Barcoder Pro");
      setMessageColor(isDarkMode ? "text-slate-400" : "text-slate-600");
    }, 4000);
  };

  // --- BULK BATCH GENERATOR LOGIC ---
  const handleRangeStartChange = (val: string) => {
    setRangeStartCode(val);
    const parsed = parseRangeCodeString(val);
    setRangePrefix(parsed.prefix);
    setRangeStartNum(parsed.num);
    setRangePadding(parsed.padding);
    setRangeSuffix(parsed.suffix);
    const endNum = parsed.num + (rangeCount - 1) * Math.max(1, rangeStep);
    const padded = parsed.padding > 0 ? String(endNum).padStart(parsed.padding, "0") : String(endNum);
    setRangeLastCode(`${parsed.prefix}${padded}${parsed.suffix}`);
  };

  const handleRangeLastChange = (val: string) => {
    setRangeLastCode(val);
    const parsed = parseRangeCodeString(val);
    if (parsed.num >= rangeStartNum) {
      const computed = Math.min(maxBulkLimit, Math.floor((parsed.num - rangeStartNum) / Math.max(1, rangeStep)) + 1);
      setRangeCount(Math.max(1, computed));
    }
  };

  const handleSetRangeCount = (count: number) => {
    const clamped = Math.min(Math.max(1, count), maxBulkLimit);
    setRangeCount(clamped);
    const endNum = rangeStartNum + (clamped - 1) * Math.max(1, rangeStep);
    const padded = rangePadding > 0 ? String(endNum).padStart(rangePadding, "0") : String(endNum);
    setRangeLastCode(`${rangePrefix}${padded}${rangeSuffix}`);
  };

  const handleApplyPreset = (presetKey: string) => {
    if (presetKey === "sku") {
      setBulkFormat("CODE128");
      setRangePrefix("PROD-");
      setRangeStartNum(1);
      setRangePadding(4);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("PROD-0001");
      setRangeLastCode("PROD-0100");
      showToast("⚡ Applied Product SKU (Code 128) preset for 100 codes!");
    } else if (presetKey === "ean13") {
      setBulkFormat("EAN13");
      setRangePrefix("");
      setRangeStartNum(1);
      setRangePadding(12);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("890123456001");
      setRangeLastCode("890123456100");
      showToast("⚡ Applied Retail Goods (EAN-13) preset with GS1 Modulo-10 checksum!");
    } else if (presetKey === "upc") {
      setBulkFormat("UPC");
      setRangePrefix("");
      setRangeStartNum(1);
      setRangePadding(11);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("012345678001");
      setRangeLastCode("012345678100");
      showToast("⚡ Applied US Retail (UPC-A) preset with Modulo-10 checksum!");
    } else if (presetKey === "code39") {
      setBulkFormat("CODE39");
      setRangePrefix("SKU-");
      setRangeStartNum(1001);
      setRangePadding(4);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("SKU-1001");
      setRangeLastCode("SKU-1100");
      showToast("⚡ Applied Logistics (Code 39) preset!");
    } else if (presetKey === "qr") {
      setBulkFormat("QR");
      setRangePrefix("https://mybrand.com/p/");
      setRangeStartNum(1);
      setRangePadding(4);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("https://mybrand.com/p/0001");
      setRangeLastCode("https://mybrand.com/p/0100");
      showToast("⚡ Applied QR Code URL preset!");
    } else if (presetKey === "numeric") {
      setBulkFormat("CODE128");
      setRangePrefix("");
      setRangeStartNum(100001);
      setRangePadding(6);
      setRangeSuffix("");
      setRangeStep(1);
      setRangeCount(100);
      setRangeStartCode("100001");
      setRangeLastCode("100100");
      showToast("⚡ Applied Numeric Serial Number preset!");
    }
  };

  const handleGenerateSequentialBulk = (overrideCount?: number) => {
    const targetCount = Math.min(Math.max(1, overrideCount || rangeCount), 250);
    setIsGeneratingBulk(true);
    showToast(`⚙️ Generating ${targetCount} sequential barcodes for ${bulkFormat}...`);

    setTimeout(() => {
      const items = generateSequentialBarcodeList(
        rangePrefix,
        rangeStartNum,
        targetCount,
        rangeStep,
        rangePadding,
        rangeSuffix,
        bulkFormat
      );

      const generated = items.map((item, idx) => {
        const detectedType = bulkAutoDetect ? (detectBarcodeType(item) || bulkFormat) : bulkFormat;
        return {
          id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
          data: item,
          type: detectedType,
          dataUrl: ""
        };
      });

      setBulkCodes(generated);
      setBulkPage(1);
      setIsGeneratingBulk(false);
      showToast(`✅ Generated ${generated.length} sequential barcodes for ${bulkFormat}!`);
    }, 200);
  };

  const handleSyncRangeToManualText = () => {
    const items = generateSequentialBarcodeList(
      rangePrefix,
      rangeStartNum,
      rangeCount,
      rangeStep,
      rangePadding,
      rangeSuffix,
      bulkFormat
    );
    setBulkInputText(items.join("\n"));
    setBulkInputMode("manual");
    showToast(`📋 Loaded ${items.length} sequential items into manual editor!`);
  };

  const handleGenerateBulk = () => {
    if (!bulkInputText.trim()) {
      showToast("❌ Please write some items first.");
      return;
    }
    setIsGeneratingBulk(true);
    showToast("⚙️ Generating bulk package...");

    setTimeout(() => {
      const rawLines = bulkInputText.split(/[\n,]+/);
      const parsedItems: string[] = [];

      for (const line of rawLines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        // Check if line contains a range syntax like "1..100" or "PROD-001..PROD-100" or "1001 to 1100"
        const rangeMatch = trimmed.match(/^(.*?)(\d+)\s*(?:\.\.|\s+to\s+)\s*(.*?)(\d+)$/i);
        if (rangeMatch) {
          const prefixA = rangeMatch[1];
          const numA = parseInt(rangeMatch[2], 10);
          const prefixB = rangeMatch[3] || prefixA;
          const numB = parseInt(rangeMatch[4], 10);
          const pad = rangeMatch[2].length;
          const start = Math.min(numA, numB);
          const end = Math.max(numA, numB);
          const count = Math.min(maxBulkLimit, end - start + 1);
          for (let k = 0; k < count; k++) {
            const currentNum = start + k;
            const padded = pad > 0 ? String(currentNum).padStart(pad, "0") : String(currentNum);
            parsedItems.push(`${prefixA}${padded}`);
            if (parsedItems.length >= maxBulkLimit) break;
          }
        } else {
          parsedItems.push(trimmed);
        }
        if (parsedItems.length >= maxBulkLimit) break;
      }

      if (parsedItems.length > maxBulkLimit) {
        showToast(`⚠️ Batch capped at ${maxBulkLimit} barcodes per session for smooth browser performance.`);
      }

      const truncatedItems = parsedItems.slice(0, maxBulkLimit);
      const generated = truncatedItems.map((item, idx) => {
        const detectedType = bulkAutoDetect ? (detectBarcodeType(item) || bulkFormat) : bulkFormat;
        const sanitizedItem = sanitizeBarcodeInput(item, detectedType).sanitized || item;
        return {
          id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
          data: sanitizedItem,
          type: detectedType,
          dataUrl: ""
        };
      });

      setBulkCodes(generated);
      setBulkPage(1);
      setIsGeneratingBulk(false);
      showToast(`✅ Generated ${generated.length} barcodes${bulkAutoDetect ? " with auto-detected formats" : ""}!`);
    }, 250);
  };

  const downloadBulkItem = async (data: string, type: string) => {
    try {
      const tempCanvas = document.createElement("canvas");
      const prefix = bulkCustomPrefix.trim() ? `${bulkCustomPrefix.trim()}_` : "";
      if (type === "QR") {
        await renderQRCode(tempCanvas, data, {
          width: Math.round(150 * bulkScaleFactor),
          margin: 2,
          color: { dark: "#000000", light: "#ffffff" }
        });
      } else if (["PDF417", "DATAMATRIX", "AZTEC"].includes(type)) {
        let bcid = type.toLowerCase();
        if (type === "DATAMATRIX") bcid = "datamatrix";
        if (type === "AZTEC") bcid = "azteccode";
        let downloadType = type;
        try {
          await renderBwipJs(tempCanvas, {
            bcid: bcid,
            text: data,
            scale: Math.max(1, Math.round(1.5 * bulkScaleFactor)),
            includetext: bulkDisplayValue,
            textxalign: 'center',
            backgroundcolor: 'ffffff'
          });
        } catch (err) {
          await renderJsBarcode(tempCanvas, data, {
            format: "CODE128",
            lineColor: "#000000",
            width: Math.max(1, bulkScaleFactor),
            height: Math.round(40 * bulkScaleFactor),
            displayValue: bulkDisplayValue,
            fontSize: 12,
            margin: 10,
            background: "#ffffff"
          });
          downloadType = `${type}_FALLBACK_CODE128`;
        }
        const imgData = tempCanvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = `Bulk_${prefix}${downloadType}_${data.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "_")}.png`;
        a.href = imgData;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      } else {
        let downloadType = type;
        try {
          await renderJsBarcode(tempCanvas, data, {
            format: type,
            lineColor: "#000000",
            width: Math.max(1, bulkScaleFactor),
            height: Math.round(40 * bulkScaleFactor),
            displayValue: bulkDisplayValue,
            fontSize: 12,
            margin: 10,
            background: "#ffffff"
          });
        } catch (e) {
          await renderJsBarcode(tempCanvas, data, {
            format: "CODE128",
            lineColor: "#000000",
            width: Math.max(1, bulkScaleFactor),
            height: Math.round(40 * bulkScaleFactor),
            displayValue: bulkDisplayValue,
            fontSize: 12,
            margin: 10,
            background: "#ffffff"
          });
          downloadType = `${type}_FALLBACK_CODE128`;
        }
        const imgData = tempCanvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = `Bulk_${prefix}${downloadType}_${data.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "_")}.png`;
        a.href = imgData;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
      const imgData = tempCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.download = `Bulk_${prefix}${type}_${data.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "_")}.png`;
      a.href = imgData;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadAllBulk = () => {
    if (bulkCodes.length === 0) return;
    showToast("⬇️ Starting secure batch download...");
    bulkCodes.forEach((code, index) => {
      setTimeout(() => {
        downloadBulkItem(code.data, code.type);
      }, index * 120); // rate-limitation buffer
    });
  };

  const handleDownloadAllAsZip = async () => {
    if (bulkCodes.length === 0) return;
    showToast(`📦 Packaging ${bulkCodes.length} barcodes into ZIP archive...`);
    setZipProgress({ current: 0, total: bulkCodes.length, label: "Packaging PNGs into ZIP" });
    try {
      const JSZipClass = await getJSZip();
      const zip = new JSZipClass();
      const folder = zip.folder("BarcoderPro_Barcodes") || zip;
      const prefix = bulkCustomPrefix.trim() ? `${bulkCustomPrefix.trim()}_` : "";

      for (let i = 0; i < bulkCodes.length; i++) {
        const code = bulkCodes[i];
        setZipProgress({ current: i + 1, total: bulkCodes.length, label: "Packaging PNGs into ZIP" });
        if (i % 15 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
        const tempCanvas = document.createElement("canvas");
        let dataUrl = "";

        if (code.type === "QR") {
          await renderQRCode(tempCanvas, code.data, {
            width: Math.round(150 * bulkScaleFactor),
            margin: 2,
            color: { dark: "#000000", light: "#ffffff" }
          });
          dataUrl = tempCanvas.toDataURL("image/png");
        } else if (["PDF417", "DATAMATRIX", "AZTEC"].includes(code.type)) {
          let bcid = code.type.toLowerCase();
          if (code.type === "DATAMATRIX") bcid = "datamatrix";
          if (code.type === "AZTEC") bcid = "azteccode";
          try {
            await renderBwipJs(tempCanvas, {
              bcid,
              text: code.data,
              scale: Math.max(1, Math.round(1.5 * bulkScaleFactor)),
              includetext: bulkDisplayValue,
              textxalign: "center",
              backgroundcolor: "ffffff"
            });
          } catch {
            await renderJsBarcode(tempCanvas, code.data, {
              format: "CODE128",
              lineColor: "#000000",
              width: Math.max(1, bulkScaleFactor),
              height: Math.round(40 * bulkScaleFactor),
              displayValue: bulkDisplayValue,
              fontSize: 12,
              margin: 10,
              background: "#ffffff"
            });
          }
          dataUrl = tempCanvas.toDataURL("image/png");
        } else {
          try {
            await renderJsBarcode(tempCanvas, code.data, {
              format: code.type,
              lineColor: "#000000",
              width: Math.max(1, bulkScaleFactor),
              height: Math.round(40 * bulkScaleFactor),
              displayValue: bulkDisplayValue,
              fontSize: 12,
              margin: 10,
              background: "#ffffff"
            });
          } catch {
            await renderJsBarcode(tempCanvas, code.data, {
              format: "CODE128",
              lineColor: "#000000",
              width: Math.max(1, bulkScaleFactor),
              height: Math.round(40 * bulkScaleFactor),
              displayValue: bulkDisplayValue,
              fontSize: 12,
              margin: 10,
              background: "#ffffff"
            });
          }
          dataUrl = tempCanvas.toDataURL("image/png");
        }

        if (dataUrl) {
          const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
          const sanitizedFilename = code.data.slice(0, 20).replace(/[^a-zA-Z0-9_-]/g, "_") || `item_${i + 1}`;
          const filename = `${prefix}${String(i + 1).padStart(3, "0")}_${code.type}_${sanitizedFilename}.png`;
          folder.file(filename, base64Data, { base64: true });
        }
      }

      const content = await zip.generateAsync({ type: "blob" });
      setZipProgress(null);
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${prefix}BarcoderPro_Bulk_Batch_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      recordBulkExport("zip", bulkCodes.length);
      showToast(`✅ Downloaded ZIP archive with all ${bulkCodes.length} barcodes!`);
    } catch (err) {
      console.error("ZIP creation error:", err);
      setZipProgress(null);
      showToast("❌ ZIP creation failed, falling back to individual downloads");
      handleDownloadAllBulk();
    }
  };

  const handleExportBulkCsv = () => {
    if (bulkCodes.length === 0) {
      showToast("⚠️ No bulk items generated yet.");
      return;
    }
    const headers = ["Index", "Data", "Symbology Type", "Generated Filename", "Timestamp", "Status"];
    const prefix = bulkCustomPrefix.trim() ? `${bulkCustomPrefix.trim()}_` : "";
    const rows = bulkCodes.map((code, idx) => {
      const sanitizedFilename = code.data.slice(0, 20).replace(/[^a-zA-Z0-9_-]/g, "_") || `item_${idx + 1}`;
      const filename = `${prefix}${String(idx + 1).padStart(2, "0")}_${code.type}_${sanitizedFilename}.png`;
      const escapedData = `"${code.data.replace(/"/g, '""')}"`;
      return [
        idx + 1,
        escapedData,
        code.type,
        `"${filename}"`,
        `"${new Date().toLocaleString()}"`,
        "Generated"
      ].join(",");
    });

    const csvContent = headers.join(",") + "\n" + rows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prefix}BarcoderPro_Bulk_Metadata_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    recordBulkExport("csv", bulkCodes.length);
    showToast("📊 CSV Metadata Report exported successfully!");
  };

  const handleExportBulkXlsx = async () => {
    if (bulkCodes.length === 0) {
      showToast("⚠️ No bulk items generated yet.");
      return;
    }
    try {
      const headers = ["Index", "Data", "Symbology Type", "Generated Filename", "Timestamp", "Status"];
      const prefix = bulkCustomPrefix.trim() ? `${bulkCustomPrefix.trim()}_` : "";
      const timestamp = new Date().toLocaleString();
      const rows = bulkCodes.map((code, idx) => {
        const sanitizedFilename = code.data.slice(0, 20).replace(/[^a-zA-Z0-9_-]/g, "_") || `item_${idx + 1}`;
        const filename = `${prefix}${String(idx + 1).padStart(2, "0")}_${code.type}_${sanitizedFilename}.png`;
        return [idx + 1, code.data, code.type, filename, timestamp, "Generated"];
      });
      const { exportRowsToXlsx } = await import("./lib/excelHelper");
      await exportRowsToXlsx({
        headers,
        rows,
        fileName: `${prefix}BarcoderPro_Bulk_Metadata_${Date.now()}.xlsx`,
        sheetName: "Bulk Barcodes",
        columnWidths: [10, 28, 16, 36, 22, 12],
      });
      recordBulkExport("xlsx", bulkCodes.length);
      showToast("📗 Excel (.xlsx) Metadata Report exported successfully!");
    } catch {
      showToast("❌ Could not export Excel (.xlsx). Please try CSV.");
    }
  };

  const handleDownloadAllAsSvgZip = async () => {
    if (bulkCodes.length === 0) {
      showToast("⚠️ No bulk items generated yet.");
      return;
    }
    showToast(`📐 Building True Vector SVG ZIP (${bulkCodes.length} files)...`);
    setZipProgress({ current: 0, total: bulkCodes.length, label: "Building Vector SVGs" });
    try {
      const { exportBulkVectorSvgZip } = await import("./lib/bulkExporters");
      await exportBulkVectorSvgZip({
        items: bulkCodes,
        scaleFactor: bulkScaleFactor,
        displayValue: bulkDisplayValue,
        customPrefix: bulkCustomPrefix,
        customLabelTag,
        onProgress: (current, total) => {
          setZipProgress({ current, total, label: "Building Vector SVGs" });
        },
      });
      setZipProgress(null);
      recordBulkExport("svg_zip", bulkCodes.length);
      showToast(`✅ Downloaded True Vector SVG ZIP (${bulkCodes.length} files)!`);
    } catch (err) {
      console.error("Vector SVG ZIP error:", err);
      setZipProgress(null);
      showToast("❌ Vector SVG ZIP export failed.");
    }
  };

  const handleDownloadBulkA4Pdf = async () => {
    if (bulkCodes.length === 0) {
      showToast("⚠️ No bulk items generated yet.");
      return;
    }
    showToast(`📄 Building Multi-Page A4 PDF Booklet (${bulkCodes.length} labels)...`);
    setZipProgress({ current: 0, total: bulkCodes.length, label: "Building A4 PDF Booklet" });
    try {
      const { exportBulkA4PdfBooklet } = await import("./lib/bulkExporters");
      const { pageCount, presetLabel } = await exportBulkA4PdfBooklet({
        items: bulkCodes,
        presetId: bulkA4Preset,
        scaleFactor: bulkScaleFactor,
        displayValue: bulkDisplayValue,
        showCutGuides: bulkPdfCutGuides,
        customPrefix: bulkCustomPrefix,
        customLabelTag,
        retailSticker: retailSticker.enabled ? retailSticker : undefined,
        onProgress: (current, total) => {
          setZipProgress({ current, total, label: "Building A4 PDF Booklet" });
        },
      });
      setZipProgress(null);
      recordBulkExport("pdf_booklet", bulkCodes.length);
      showToast(`✅ Downloaded ${pageCount}-page A4 PDF Booklet (${presetLabel})!`);
    } catch (err) {
      console.error("A4 PDF Booklet export error:", err);
      setZipProgress(null);
      showToast("❌ A4 PDF Booklet export failed.");
    }
  };

  const handleBulkAddHistoryToQueue = (itemsToAdd?: RecentItem[]) => {
    const items = itemsToAdd || recentItems;
    if (items.length === 0) {
      showToast("⚠️ History is empty. Generate codes first.");
      return;
    }
    const linesToAdd = items.map(x => x.data).join("\n");
    
    setBulkInputText(prev => {
      if (!prev.trim() || prev === "PROD_A01\nPROD_A02\nPROD_A03\n102856\n102857") {
        return linesToAdd;
      }
      return `${prev.trim()}\n${linesToAdd}`;
    });

    navigate("/bulk-barcode-generator");
    showToast(`📥 Pulled ${items.length} history item${items.length > 1 ? "s" : ""} into Bulk Generator queue!`);
  };

  // --- ONLINE CAMERA BARCODE SCANNER LOGIC ---
  const stopCameraScanner = (silent: boolean = false) => {
    if (scannerIntervalRef.current !== null) {
      window.clearInterval(scannerIntervalRef.current);
      scannerIntervalRef.current = null;
    }
    if (scannerStreamRef.current) {
      scannerStreamRef.current.getTracks().forEach((track) => track.stop());
      scannerStreamRef.current = null;
    }
    if (scannerVideoRef.current) {
      scannerVideoRef.current.srcObject = null;
    }
    setHasScannerTorch(false);
    setIsScannerTorchOn(false);
    setIsScanning(false);
    if (!silent) {
      showToast("⏹️ Camera sensor offline");
    }
  };

  useEffect(() => {
    if (!isScannerPath(currentPath) && isScanning) {
      stopCameraScanner(true);
    }
  }, [currentPath, isScanning]);

  useEffect(() => {
    return () => {
      if (scannerIntervalRef.current !== null) {
        window.clearInterval(scannerIntervalRef.current);
        scannerIntervalRef.current = null;
      }
      if (scannerStreamRef.current) {
        scannerStreamRef.current.getTracks().forEach((track) => track.stop());
        scannerStreamRef.current = null;
      }
    };
  }, []);

  const startCameraScanner = async (overrideFacing?: "environment" | "user") => {
    const targetFacing = overrideFacing || scannerFacingMode;
    stopCameraScanner(true);
    setCameraError(null);
    setIsScanning(true);
    showToast("📸 Initializing live optical scanner...");

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Camera access requires HTTPS or a browser supporting MediaDevices.");
        setIsScanning(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      scannerStreamRef.current = stream;

      const videoEl = scannerVideoRef.current;
      if (videoEl) {
        videoEl.srcObject = stream;
        await videoEl.play().catch(() => {});
      }

      const videoTrack = stream.getVideoTracks()[0];
      const capabilities = videoTrack && typeof videoTrack.getCapabilities === "function"
        ? (videoTrack.getCapabilities() as { torch?: boolean })
        : undefined;
      setHasScannerTorch(Boolean(capabilities?.torch));

      const {
        createNativeBarcodeDetector,
        normalizeDetectedFormat,
        playScannerBeep,
      } = await import("./lib/realBarcodeScanner");

      const detector = await createNativeBarcodeDetector();
      if (!detector) {
        setCameraError(
          "Live camera preview is active, but automatic frame decoding requires Chrome, Edge, or Android BarcodeDetector. You can still use image upload or preset traces below."
        );
        return;
      }

      let isDetectingFrame = false;
      scannerIntervalRef.current = window.setInterval(async () => {
        const currentVideo = scannerVideoRef.current;
        if (!currentVideo || currentVideo.readyState < 2 || isDetectingFrame) return;

        isDetectingFrame = true;
        try {
          const matches = await detector.detect(currentVideo);
          const valid = matches.find((m) => m && typeof m.rawValue === "string" && m.rawValue.trim().length > 0);
          if (valid) {
            const decodedText = valid.rawValue.trim();
            const decodedFormat = normalizeDetectedFormat(valid.format);
            const now = Date.now();
            if (
              lastDecodedScanRef.current.text !== decodedText ||
              now - lastDecodedScanRef.current.at > 1800
            ) {
              lastDecodedScanRef.current = { text: decodedText, at: now };
              playScannerBeep();
              try {
                navigator.vibrate?.(55);
              } catch {}
              setScannedResult({ format: decodedFormat, text: decodedText });
              addScanToHistory(decodedFormat, decodedText);
              showToast(`✅ Decoded ${decodedFormat}: ${decodedText.slice(0, 28)}`);
            }
          }
        } catch {
          // Skip transient frame read errors
        } finally {
          isDetectingFrame = false;
        }
      }, 220);

      showToast("🟢 Live optical scanner ready");
    } catch (err) {
      console.warn("Camera initialization failed:", err);
      stopCameraScanner(true);
      setCameraError(
        "Camera permission was blocked or no camera hardware is available. Upload a barcode image or use the preset traces below."
      );
    }
  };

  const switchScannerCamera = () => {
    const nextMode: "environment" | "user" = scannerFacingMode === "environment" ? "user" : "environment";
    setScannerFacingMode(nextMode);
    if (isScanning) {
      startCameraScanner(nextMode);
    }
  };

  const toggleScannerTorch = async () => {
    const track = scannerStreamRef.current?.getVideoTracks()[0];
    if (!track || typeof track.applyConstraints !== "function") return;
    const nextTorch = !isScannerTorchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as MediaTrackConstraintSet],
      });
      setIsScannerTorchOn(nextTorch);
      showToast(nextTorch ? "🔦 Flashlight enabled" : "🔦 Flashlight disabled");
    } catch {
      showToast("⚠️ Hardware torch control unavailable on this lens");
    }
  };

  const processDecodedImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("⚠️ Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    setCameraError(null);
    showToast("🔍 Decoding barcode from image...");
    const { decodeBarcodeFromImageFile, playScannerBeep } = await import("./lib/realBarcodeScanner");
    const outcome = await decodeBarcodeFromImageFile(file);

    if (outcome.ok && outcome.text) {
      const format = outcome.format || "CODE128";
      playScannerBeep();
      setScannedResult({ format, text: outcome.text });
      addScanToHistory(format, outcome.text);
      showToast(`✅ Decoded ${format}: ${outcome.text.slice(0, 32)}`);
    } else if (outcome.reason === "unsupported") {
      const msg =
        "Native image barcode decoding requires Chrome, Edge, or Android BarcodeDetector. Use Chrome/Edge or test with the sandbox traces below.";
      setCameraError(msg);
      showToast("⚠️ Browser BarcodeDetector API unavailable here.");
    } else if (outcome.reason === "load_error") {
      showToast("❌ Could not read the selected image file.");
    } else {
      showToast("⚠️ No readable barcode or QR code detected in this image.");
    }
  };

  const handleImageUploadScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    processDecodedImageFile(file);
  };

  const triggerPresetScan = (format: string, text: string) => {
    showToast(`🔄 Reading ${format} trace...`);
    setTimeout(() => {
      setScannedResult({ format, text });
      addScanToHistory(format, text);
      showToast("✅ Trace decoded!");
    }, 350);
  };

  const addScanToHistory = (format: string, text: string) => {
    recordCameraScan(format);
    const timeString = new Date().toLocaleTimeString();
    setScannerHistory(prev => {
      const filtered = prev.filter(item => !(item.text === text && item.format === format));
      const newItem = {
        id: `${Date.now()}-${Math.random()}`,
        format,
        text,
        time: timeString
      };
      return [newItem, ...filtered].slice(0, 10);
    });
  };

  const handleCopyText = (val: string) => {
    navigator.clipboard.writeText(val);
    showToast("📋 Copied to clipboard!");
  };

  // --- SPECIALIZED SUB-PAGE VIEW RENDERERS ---

  // 1. ONLINE BARCODE SCANNER VIEW
  const renderScannerPage = () => {
    return (
      <div className="space-y-8 animate-fade">
        <div className="text-center mb-6">
          <span className="px-3 py-1 bg-blue-600/10 text-blue-500 font-bold rounded-full text-[10px] uppercase tracking-widest">
            Privacy-First Decryption Suite
          </span>
          <h1 className={`text-2xl sm:text-3xl font-extrabold mt-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            📸 High-Accuracy Barcode & QR Code Scanner
          </h1>
          <p className={`text-xs sm:text-sm mt-2 max-w-xl mx-auto ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Use your device's webcam lens or upload code exports directly. 100% cloud-free, secure, and processes everything locally in browser sandbox memory.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Scanner Box */}
          <div className="lg:col-span-7 space-y-6">
            <div className={`p-5 sm:p-6 rounded-2rem border transition-all duration-300 ${
              isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
            }`}>
              
              {/* Live Camera & Drop-to-Decode Optical Viewport */}
              <div
                className={`relative aspect-video rounded-xl bg-slate-950 overflow-hidden border flex flex-col items-center justify-center p-4 transition-colors ${
                  isDraggingScannerFile ? "border-blue-500 ring-2 ring-blue-500/40" : "border-slate-800"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingScannerFile(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDraggingScannerFile(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingScannerFile(false);
                  const droppedFile = e.dataTransfer.files?.[0];
                  if (droppedFile) processDecodedImageFile(droppedFile);
                }}
              >
                <video
                  ref={scannerVideoRef}
                  playsInline
                  muted
                  autoPlay
                  className={isScanning ? "absolute inset-0 w-full h-full object-cover" : "hidden"}
                />

                {isScanning ? (
                  <>
                    <div className="absolute inset-0 bg-slate-950/20 pointer-events-none z-10"></div>
                    {/* Alignment reticle overlay */}
                    <div className="relative w-44 h-44 sm:w-52 sm:h-52 border-2 border-emerald-500/70 rounded-2xl flex items-center justify-center pointer-events-none z-20">
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-400"></div>
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-400"></div>
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-400"></div>
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-400"></div>
                      <div className="w-full h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse"></div>
                    </div>
                    {cameraError ? (
                      <p className="absolute bottom-3 left-3 right-3 text-[11px] text-amber-300 bg-black/75 px-3 py-1.5 rounded-lg text-center z-20">
                        ⚠️ {cameraError}
                      </p>
                    ) : (
                      <p className="absolute bottom-3 text-[11px] text-emerald-300 font-bold bg-black/75 px-3 py-1 rounded-lg z-20">
                        {typeof window !== "undefined" && "BarcodeDetector" in window
                          ? "🎥 Live optical detector active — align barcode inside frame"
                          : "🎥 Camera live — auto-detect requires Chrome/Edge BarcodeDetector"}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-center space-y-3 z-10 px-4">
                    <span className="text-4xl">📸</span>
                    <p className="text-xs sm:text-sm text-slate-200 font-semibold">
                      {isDraggingScannerFile ? "Drop Barcode or QR Image to Decode" : "Optical Scanner Ready"}
                    </p>
                    {cameraError ? (
                      <p className="text-[11px] text-amber-300 max-w-sm mx-auto leading-relaxed">
                        ⚠️ {cameraError}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                        Start your device camera for real-time scanning or drop/upload any PNG, JPG, or WebP barcode image.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => startCameraScanner()}
                      className="min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-extrabold cursor-pointer transition-colors inline-flex items-center justify-center"
                    >
                      Start Live Camera Scanner
                    </button>
                  </div>
                )}
              </div>

              {/* Scanning controls row */}
              <div className="mt-5 flex gap-2.5 flex-wrap justify-center sm:justify-start">
                {isScanning && (
                  <>
                    <button
                      type="button"
                      onClick={() => stopCameraScanner()}
                      className="min-h-[44px] px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-extrabold cursor-pointer transition-colors"
                    >
                      Stop Camera
                    </button>
                    <button
                      type="button"
                      onClick={switchScannerCamera}
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        isDarkMode
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-white"
                          : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800"
                      }`}
                    >
                      🔄 Flip ({scannerFacingMode === "environment" ? "Rear" : "Front"})
                    </button>
                    {hasScannerTorch && (
                      <button
                        type="button"
                        onClick={toggleScannerTorch}
                        className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                          isScannerTorchOn
                            ? "bg-amber-500 border-amber-400 text-slate-950"
                            : isDarkMode
                              ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-white"
                              : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800"
                        }`}
                      >
                        {isScannerTorchOn ? "🔦 Torch On" : "🔦 Torch Off"}
                      </button>
                    )}
                  </>
                )}

                {/* Upload image scanner option */}
                <label className="min-h-[44px] px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold cursor-pointer transition-colors relative inline-flex items-center">
                  📁 Upload Barcode / QR Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUploadScan}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Simulated Live Traces / Presets */}
            <div className={`p-5 sm:p-6 rounded-2rem border transition-all duration-300 ${
              isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <h3 className={`text-sm font-extrabold mb-3 uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-750"}`}>
                📦 Visual Testing Sandbox Traces
              </h3>
              <p className={`text-[10px] mb-4 leading-relaxed ${isDarkMode ? "text-slate-500" : "text-slate-500 font-medium"}`}>
                No device barcode at hand? Click any of our standard corporate configurations below to simulate instant high-speed optical scanning:
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => triggerPresetScan("EAN13", "4006381333931")}
                  className={`p-3 rounded-lg border text-left text-xs font-semibold cursor-pointer transition-all ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900" : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 shadow-xs"
                  }`}
                >
                  <p className="text-[10px] text-blue-500 font-bold mb-0.5">Wal-Mart Products</p>
                  <p className="font-mono">4006381333931</p>
                  <p className="text-[9px] text-slate-500 font-extrabold mt-1">Format: EAN-13 (Standard)</p>
                </button>
                
                <button
                  onClick={() => triggerPresetScan("CODE128", "AMZN-FBA-LOGIS-90285")}
                  className={`p-3 rounded-lg border text-left text-xs font-semibold cursor-pointer transition-all ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900" : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 shadow-xs"
                  }`}
                >
                  <p className="text-[10px] text-blue-500 font-bold mb-0.5">Amazon Logistics</p>
                  <p className="font-mono truncate">AMZN-FBA-90285</p>
                  <p className="text-[9px] text-slate-500 font-extrabold mt-1">Format: Code 128 (High-Density)</p>
                </button>

                <button
                  onClick={() => triggerPresetScan("UPC", "012000042416")}
                  className={`p-3 rounded-lg border text-left text-xs font-semibold cursor-pointer transition-all ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900" : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 shadow-xs"
                  }`}
                >
                  <p className="text-[10px] text-blue-500 font-bold mb-0.5">Retail UPC Code</p>
                  <p className="font-mono">012000042416</p>
                  <p className="text-[9px] text-slate-500 font-extrabold mt-1">Format: UPC-A (US Retail)</p>
                </button>

                <button
                  onClick={() => triggerPresetScan("QR", getDynamicUrl("/"))}
                  className={`p-3 rounded-lg border text-left text-xs font-semibold cursor-pointer transition-all ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900" : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 shadow-xs"
                  }`}
                >
                  <p className="text-[10px] text-blue-500 font-bold mb-0.5">Corporate Website Link</p>
                  <p className="font-mono truncate text-[10px]">{getDynamicUrl("/")}</p>
                  <p className="text-[9px] text-slate-500 font-extrabold mt-1">Format: QR Code (2D Matrix)</p>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Scan Result & Scanned Memory history */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Real-time Decryption analysis readout */}
            <div className={`p-5 sm:p-6 rounded-2rem border transition-all duration-300 ${
              isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <h3 className={`text-base font-extrabold mb-3 ${isDarkMode ? "text-slate-100" : "text-slate-800"}`}>
                🔍 Live Decryption Readout
              </h3>
              {scannedResult ? (
                <div className={`p-4 rounded-xl space-y-3.5 transition-all text-xs border ${
                  isDarkMode ? "bg-slate-950 border-yellow-500/20" : "bg-amber-50/40 border-yellow-200 shadow-inner"
                }`}>
                  <div>
                    <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 font-bold rounded-full text-[9px] tracking-wide uppercase">
                      Decryption Success
                    </span>
                    <p className={`font-mono text-base font-black mt-2 select-all ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      {scannedResult.text}
                    </p>
                  </div>

                  <div className={`border-t pt-3 flex justify-between items-center text-[11px] ${
                    isDarkMode ? "border-slate-850" : "border-slate-200"
                  }`}>
                    <div>
                      <p className={isDarkMode ? "text-slate-550" : "text-slate-500 font-bold"}>Symbology Type:</p>
                      <p className={`font-bold mt-0.5 ${isDarkMode ? "text-white" : "text-slate-800"}`}>{scannedResult.format}</p>
                    </div>
                    <div>
                      <p className={isDarkMode ? "text-slate-550" : "text-slate-500 font-bold"}>Optical Classification:</p>
                      <p className={`font-bold mt-0.5 ${isDarkMode ? "text-white" : "text-slate-800"}`}>
                        {scannedResult.format === "QR" ? "2D Matrix" : "1D Linear"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyText(scannedResult.text)}
                      className="min-h-[38px] px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetType = BARCODE_TYPES.some((t) => t.id === scannedResult.format)
                          ? scannedResult.format
                          : "CODE128";
                        setIsAutoDetectEnabled(false);
                        setCurrentType(targetType);
                        setUserInput(scannedResult.text);
                        navigate("/");
                        showToast(`⚡ Loaded ${targetType} into Studio`);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Open in Studio
                    </button>
                    {scannedResult.text.startsWith("http") && (
                      <a
                        href={scannedResult.text}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center justify-center no-underline"
                      >
                        Visit Link
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className={`p-8 border-2 border-dashed rounded-xl text-center space-y-1.5 ${
                  isDarkMode ? "bg-slate-950/40 border-slate-800 text-slate-500" : "bg-slate-50 border-slate-350 text-slate-600 shadow-sm"
                }`}>
                  <span className="text-2xl mt-1 block">🔍</span>
                  <p className="text-[11px] font-bold">Waiting for optical sensor triggers</p>
                  <p className="text-[9px] max-w-xs mx-auto">
                    Start webcam, choose a visual testing configuration, or drag a formatted PNG here to perform decodes.
                  </p>
                </div>
              )}
            </div>

            {/* Offline scanned memory logger */}
            <div className={`p-5 sm:p-6 rounded-2rem border transition-all duration-300 ${
              isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <h3 className={`text-sm font-extrabold mb-3 uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-750"}`}>
                🗂️ Active Device Session Memory ({scannerHistory.length})
              </h3>
              
              {scannerHistory.length > 0 ? (
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {scannerHistory.map((item) => (
                    <div 
                      key={item.id}
                      className={`p-2.5 rounded-lg border text-xs flex justify-between items-center transition-all ${
                        isDarkMode ? "bg-slate-950 border-slate-850 hover:border-slate-800" : "bg-slate-50 border-slate-200 hover:border-slate-300 shadow-xs"
                      }`}
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <p className={`font-mono font-bold truncate ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>{item.text}</p>
                        <p className="text-[8px] text-slate-500 uppercase font-extrabold mt-0.5">{item.format} • {item.time}</p>
                      </div>
                      <button
                        onClick={() => handleCopyText(item.text)}
                        className="p-1 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[9px] font-bold cursor-pointer"
                        title="Copy text"
                      >
                        Copy
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => setScannerHistory([])}
                    className="w-full py-1 text-[9px] uppercase tracking-wider font-extrabold text-rose-500 hover:underline"
                  >
                    Clear Session Logs
                  </button>
                </div>
              ) : (
                <p className="text-[10px] text-slate-500 text-center py-6 font-semibold">Active device scanner cache is empty</p>
              )}
            </div>

          </div>
        </div>

        {/* Warehouse Continuous Scanner-to-Excel / CSV Audit Mode */}
        <React.Suspense fallback={null}>
          <ScannerExcelAudit
            isDarkMode={isDarkMode}
            showToast={showToast}
            latestScannedCode={scannedResult?.text}
            latestScannedFormat={scannedResult?.format}
          />
        </React.Suspense>

        {/* Symbology & Optical Decoder AEO Specification Card */}
        <React.Suspense fallback={null}>
          <SymbologyAeoCard
            currentPath="/barcode-scanner"
            currentType={currentType}
            currentData={scannedResult?.text || userInput}
            isDarkMode={isDarkMode}
            navigate={navigate}
            showToast={showToast}
          />
        </React.Suspense>

        {/* Responsive Ad Placement on Scanner Page */}
        {isNonCriticalReady && (
          <React.Suspense fallback={null}>
            <AdsterraResponsiveBanner className="mt-8" />
          </React.Suspense>
        )}
      </div>
    );
  };

  // CSV / Excel (.xlsx) File Parser & Uploader for Bulk Batch Generator
  const handleCsvFileUpload = async (file: File) => {
    if (!file) return;
    const lowerFileName = file.name.toLowerCase();
    if (lowerFileName.endsWith(".xls") && !lowerFileName.endsWith(".xlsx")) {
      showToast("⚠️ Legacy .xls format is not supported. Save as .xlsx or .csv and retry.");
      return;
    }
    if (
      lowerFileName.endsWith(".xlsx") ||
      file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      try {
        const { readExcelRows, extractBarcodeValuesFromRows } = await import("./lib/excelHelper");
        const rows = await readExcelRows(file);
        const extractedCodes = extractBarcodeValuesFromRows(rows);
        if (extractedCodes.length === 0) {
          showToast("⚠️ Could not extract any valid barcode rows from Excel.");
          return;
        }
        setBulkInputMode("manual");
        setBulkInputText(extractedCodes.join("\n"));
        showToast(`✅ Imported ${extractedCodes.length} barcodes from ${file.name}!`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error parsing Excel (.xlsx) file.";
        showToast(`❌ ${msg}`);
      }
      return;
    }

    const MAX_CSV_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB Safety Cap
    if (file.size > MAX_CSV_SIZE_BYTES) {
      showToast("❌ CSV file is too large. Maximum allowed size is 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text || !text.trim()) {
          showToast("⚠️ Empty file selected.");
          return;
        }

        // Split into lines
        const lines = text.split(/\r\n|\n|\r/).map((r) => r.trim()).filter((r) => r.length > 0);
        if (lines.length === 0) {
          showToast("⚠️ No data lines found in CSV.");
          return;
        }

        // Detect delimiter: comma, semicolon, tab, or pipe
        const firstLine = lines[0];
        let delimiter = ",";
        if (firstLine.includes("\t")) delimiter = "\t";
        else if (firstLine.includes(";") && !firstLine.includes(",")) delimiter = ";";
        else if (firstLine.includes("|") && !firstLine.includes(",")) delimiter = "|";

        // Check if row 0 has header tokens
        const headerTokens = firstLine.split(delimiter).map((t) => t.trim().replace(/^["']|["']$/g, "").toLowerCase());
        const barcodeColIdx = headerTokens.findIndex((h) => 
          ["barcode", "code", "id", "sku", "data", "value", "upc", "ean", "serial", "number", "item"].some((k) => h.includes(k))
        );

        // Determine if first row is a descriptive header
        const hasHeader = barcodeColIdx !== -1 || headerTokens.some((h) => isNaN(Number(h)) && h.length > 0 && !h.match(/^[0-9A-Z\-_]+$/));
        const startIndex = hasHeader ? 1 : 0;
        const targetCol = barcodeColIdx !== -1 ? barcodeColIdx : 0;

        const extractedCodes: string[] = [];
        for (let i = startIndex; i < lines.length; i++) {
          const row = lines[i];
          const cols = row.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ""));
          const rawVal = cols[targetCol] !== undefined && cols[targetCol] !== "" ? cols[targetCol] : cols[0];
          if (rawVal && rawVal.length > 0) {
            // Neutralize CSV formula injection (=, +, -, @) via sanitizeCsvCell
            const cleanVal = rawVal.replace(/^[=+\-@\t\r]/, "'");
            extractedCodes.push(cleanVal);
          }
        }

        if (extractedCodes.length === 0) {
          showToast("⚠️ Could not extract any valid barcode lines from CSV.");
          return;
        }

        // Switch automatically to manual custom text mode and populate
        setBulkInputMode("manual");
        setBulkInputText(extractedCodes.join("\n"));
        showToast(`✅ Successfully parsed ${extractedCodes.length} barcodes from ${file.name}!`);
      } catch (err) {
        console.error(err);
        showToast("❌ Error parsing CSV file. Please verify formatting.");
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const sample = "Barcode,Product Name,SKU,Department\nPROD-00101,Standard Widget,WGT-101,Warehouse\nPROD-00102,Premium Fastener,FST-102,Manufacturing\nPROD-00103,Smart Tag,TAG-103,Logistics\nPROD-00104,Universal Sensor,SNS-104,Electronics\nPROD-00105,Safety Latch,LTC-105,Security\nPROD-00106,Industrial Cable,CBL-106,Electrical";
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "barcoder_sample_bulk_import.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("📥 Downloaded Sample CSV Template!");
  };

  // 2. BULK BATCH GENERATOR VIEW
  const renderBulkGeneratorPage = () => {
    const filteredCodes = bulkCodes.filter((c) =>
      c.data.toLowerCase().includes(bulkFilterQuery.toLowerCase())
    );
    const effectivePerPage = bulkPerPage === 0 ? filteredCodes.length : bulkPerPage;
    const totalPages = Math.max(1, Math.ceil(filteredCodes.length / (effectivePerPage || 40)));
    const displayedCodes =
      bulkPerPage === 0
        ? filteredCodes
        : filteredCodes.slice((bulkPage - 1) * effectivePerPage, bulkPage * effectivePerPage);

    const previewSamples = generateSequentialBarcodeList(
      rangePrefix,
      rangeStartNum,
      Math.min(rangeCount, 3),
      rangeStep,
      rangePadding,
      rangeSuffix,
      bulkFormat
    );
    const lastPreviewSample =
      rangeCount > 3
        ? generateSequentialBarcodeList(
            rangePrefix,
            rangeStartNum + (rangeCount - 1) * Math.max(1, rangeStep),
            1,
            rangeStep,
            rangePadding,
            rangeSuffix,
            bulkFormat
          )[0]
        : null;

    const isRetailFormat = ["EAN13", "UPC", "EAN8", "ISBN"].includes(bulkFormat);

    return (
      <div className="space-y-8 animate-fade">
        <div className="text-center mb-6">
          <span className="px-3 py-1 bg-blue-600/10 text-blue-500 font-bold rounded-full text-[10px] uppercase tracking-widest">
            Enterprise Batch Facility
          </span>
          <h1 className={`text-2xl sm:text-3xl font-extrabold mt-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            📦 Multi-Format Bulk Barcode Batch Creator
          </h1>
          <p className={`text-xs sm:text-sm mt-3 max-w-2xl mx-auto ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Generate up to 250 barcodes in 1-click! Use our <strong>Sequential Range Generator</strong> (start to last) to create 100 or 200 barcodes instantly, or paste custom data. Supports all 18+ formats with auto-calculated Modulo-10 checksums and high-res ZIP export.
          </p>
        </div>

        {/* Input area configuration widget */}
        <div className={`p-4 sm:p-6 rounded-2rem border transition-all duration-300 min-w-0 max-w-full overflow-hidden ${
          isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
        }`}>
          {/* Mode Switcher Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5 flex-wrap gap-3 min-w-0 max-w-full">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 max-w-full">
              <button
                id="bulk-mode-range-tab"
                type="button"
                onClick={() => setBulkInputMode("range")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  bulkInputMode === "range"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>⚡</span>
                <span>Sequential Range</span>
                <span className="hidden xs:inline ml-0.5 px-1.5 py-0.5 bg-emerald-500 text-white rounded-full text-[9px] font-bold">
                  100-200 1-Click
                </span>
              </button>
              <button
                id="bulk-mode-manual-tab"
                type="button"
                onClick={() => setBulkInputMode("manual")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  bulkInputMode === "manual"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>📝</span>
                <span>Custom Text / Paste List</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 max-w-full">
              <input
                type="file"
                ref={csvFileInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleCsvFileUpload(e.target.files[0]);
                    e.target.value = "";
                  }
                }}
                accept=".csv,.tsv,.txt,.xlsx,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => csvFileInputRef.current?.click()}
                className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 uppercase tracking-wider flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer transition-colors shadow-xs active:scale-95 whitespace-nowrap"
                title="Upload CSV, TSV, or Excel (.xlsx) file of barcodes and automatically populate list"
              >
                <span>📁</span> Upload CSV / Excel
              </button>

              <button
                type="button"
                onClick={() => setIsReferralModalOpen(true)}
                className="text-xs font-extrabold text-amber-600 dark:text-amber-400 hover:text-amber-500 uppercase tracking-wider flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 hover:bg-amber-500/10 cursor-pointer transition-colors shadow-xs active:scale-95 whitespace-nowrap"
                title="Share Barcoder Pro (Rewards Coming Soon)"
              >
                <span>🎁</span> Share &amp; Refer
              </button>

              <button
                type="button"
                onClick={() => setIsBulkSettingsModalOpen(true)}
                className="text-xs font-bold text-blue-500 hover:text-blue-400 uppercase tracking-wider flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/20 hover:bg-blue-500/10 cursor-pointer transition-colors whitespace-nowrap"
                title="Configure Bulk Generator settings"
              >
                <span>⚙️</span> Batch Settings
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start min-w-0 max-w-full">
            {/* Main configuration column */}
            <div className="md:col-span-8 space-y-4 min-w-0 max-w-full">
              {bulkInputMode === "range" ? (
                <div className="space-y-4 animate-fade">
                  {/* Quick Preset Templates */}
                  <div>
                    <label className={`block text-[10px] font-bold uppercase tracking-wider mb-2 ${
                      isDarkMode ? "text-slate-400" : "text-slate-600"
                    }`}>
                      ⚡ 1-Click Quick Presets (Auto-sets Format & Sequence)
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("sku")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          bulkFormat === "CODE128" && rangePrefix === "PROD-"
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>📦</span> SKU (Code 128)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("ean13")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          bulkFormat === "EAN13"
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>🛒</span> Retail (EAN-13 Checksum)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("upc")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          bulkFormat === "UPC"
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>🏷️</span> US Retail (UPC-A)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("code39")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          bulkFormat === "CODE39"
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>🏭</span> Logistics (Code 39)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("qr")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          bulkFormat === "QR"
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>📱</span> QR URLs
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset("numeric")}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                          rangePrefix === "" && rangeStartNum === 100001
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>🔢</span> Numeric Serial
                      </button>
                    </div>
                  </div>

                  {/* Start to Last Input Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bulk-range-start-input" className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}>
                        Start Barcode / Code <span className="text-blue-500">*</span>
                      </label>
                      <input
                        id="bulk-range-start-input"
                        type="text"
                        value={rangeStartCode}
                        onChange={(e) => handleRangeStartChange(e.target.value)}
                        placeholder="e.g. PROD-0001 or 890123456001"
                        aria-label="Start Barcode or Code"
                        className={`w-full px-4 py-2.5 rounded-xl border font-mono text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                          isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                        }`}
                      />
                      <p className={`text-[9px] mt-1 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        Initial serial prefix &amp; number (e.g., PROD-0001 or 1001)
                      </p>
                    </div>

                    <div>
                      <label htmlFor="bulk-range-last-input" className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}>
                        Last Barcode / End Code
                      </label>
                      <input
                        id="bulk-range-last-input"
                        type="text"
                        value={rangeLastCode}
                        onChange={(e) => handleRangeLastChange(e.target.value)}
                        placeholder="e.g. PROD-0100 or PROD-0200"
                        aria-label="Last Barcode or End Code"
                        className={`w-full px-4 py-2.5 rounded-xl border font-mono text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                          isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                        }`}
                      />
                      <p className={`text-[9px] mt-1 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        Ending serial code (auto-updates quantity count)
                      </p>
                    </div>
                  </div>

                  {/* Quantity Count Selector & Quick Count Presets */}
                  <div className={`p-4 rounded-xl border ${
                    isDarkMode ? "bg-slate-950/60 border-slate-800/80" : "bg-blue-50/40 border-blue-100"
                  }`}>
                    <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                      <label htmlFor="bulk-range-count-input" className={`text-[10px] font-bold uppercase tracking-wider ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}>
                        Total Codes To Generate (1 to 250):
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSetRangeCount(50)}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                            rangeCount === 50
                              ? "bg-blue-600 text-white"
                              : isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                          }`}
                        >
                          50 Codes
                        </button>
                        <button
                          id="bulk-range-100-btn"
                          type="button"
                          onClick={() => handleSetRangeCount(100)}
                          className={`px-3 py-1 rounded-md text-[10px] font-black transition-all cursor-pointer shadow-xs ${
                            rangeCount === 100
                              ? "bg-blue-600 text-white ring-2 ring-blue-400"
                              : isDarkMode ? "bg-slate-800 text-emerald-400 hover:bg-slate-700 font-bold" : "bg-white text-blue-600 hover:bg-slate-100 border border-blue-300"
                          }`}
                        >
                          ⚡ 100 Codes
                        </button>
                        <button
                          id="bulk-range-200-btn"
                          type="button"
                          onClick={() => handleSetRangeCount(200)}
                          className={`px-3 py-1 rounded-md text-[10px] font-black transition-all cursor-pointer shadow-xs ${
                            rangeCount === 200
                              ? "bg-blue-600 text-white ring-2 ring-blue-400"
                              : isDarkMode ? "bg-slate-800 text-amber-400 hover:bg-slate-700 font-bold" : "bg-white text-purple-600 hover:bg-slate-100 border border-purple-300"
                          }`}
                        >
                          🚀 200 Codes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetRangeCount(250)}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                            rangeCount === 250
                              ? "bg-blue-600 text-white"
                              : isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                          }`}
                        >
                          🔥 250 Max
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        id="bulk-range-count-input"
                        type="range"
                        min="1"
                        max="250"
                        value={rangeCount}
                        onChange={(e) => handleSetRangeCount(parseInt(e.target.value, 10) || 1)}
                        aria-label="Total codes to generate slider"
                        className="flex-1 accent-blue-600 cursor-pointer h-2"
                      />
                      <label htmlFor="bulk-range-count-number" className="sr-only">Total codes to generate number</label>
                      <input
                        id="bulk-range-count-number"
                        type="number"
                        min="1"
                        max="250"
                        value={rangeCount}
                        onChange={(e) => handleSetRangeCount(parseInt(e.target.value, 10) || 1)}
                        aria-label="Total codes to generate count"
                        className={`w-18 px-2 py-1 text-center font-bold text-xs rounded-lg border outline-none font-mono ${
                          isDarkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Advanced fine-tuning toggle */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsAdvancedRangeOpen(!isAdvancedRangeOpen)}
                      className="text-[11px] font-bold text-blue-500 hover:text-blue-400 flex items-center gap-1 cursor-pointer transition-colors select-none"
                    >
                      <span>{isAdvancedRangeOpen ? "▲ Hide" : "▼ Show"} Fine-Tuning Options</span>
                      <span className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        (Prefix, Suffix, Padding, Step)
                      </span>
                    </button>

                    {isAdvancedRangeOpen && (
                      <div className={`mt-3 p-4 rounded-xl border grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade ${
                        isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-50 border-slate-200"
                      }`}>
                        <div>
                          <label htmlFor="bulk-range-prefix-input" className={`block text-[9px] font-bold uppercase tracking-wider mb-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                            Prefix
                          </label>
                          <input
                            id="bulk-range-prefix-input"
                            type="text"
                            value={rangePrefix}
                            onChange={(e) => {
                              setRangePrefix(e.target.value);
                              const endNum = rangeStartNum + (rangeCount - 1) * Math.max(1, rangeStep);
                              const padded = rangePadding > 0 ? String(endNum).padStart(rangePadding, "0") : String(endNum);
                              setRangeStartCode(`${e.target.value}${String(rangeStartNum).padStart(rangePadding, "0")}${rangeSuffix}`);
                              setRangeLastCode(`${e.target.value}${padded}${rangeSuffix}`);
                            }}
                            placeholder="e.g. PROD-"
                            aria-label="Serial barcode prefix"
                            className={`w-full px-2 py-1.5 text-xs font-mono rounded-lg border outline-none ${
                              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                            }`}
                          />
                        </div>

                        <div>
                          <label htmlFor="bulk-range-suffix-input" className={`block text-[9px] font-bold uppercase tracking-wider mb-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                            Suffix
                          </label>
                          <input
                            id="bulk-range-suffix-input"
                            type="text"
                            value={rangeSuffix}
                            onChange={(e) => {
                              setRangeSuffix(e.target.value);
                              const endNum = rangeStartNum + (rangeCount - 1) * Math.max(1, rangeStep);
                              const padded = rangePadding > 0 ? String(endNum).padStart(rangePadding, "0") : String(endNum);
                              setRangeStartCode(`${rangePrefix}${String(rangeStartNum).padStart(rangePadding, "0")}${e.target.value}`);
                              setRangeLastCode(`${rangePrefix}${padded}${e.target.value}`);
                            }}
                            placeholder="e.g. -A"
                            aria-label="Serial barcode suffix"
                            className={`w-full px-2 py-1.5 text-xs font-mono rounded-lg border outline-none ${
                              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                            }`}
                          />
                        </div>

                        <div>
                          <label htmlFor="bulk-range-padding-select" className={`block text-[9px] font-bold uppercase tracking-wider mb-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                            Min Digits (Padding)
                          </label>
                          <select
                            id="bulk-range-padding-select"
                            value={rangePadding}
                            onChange={(e) => {
                              const p = parseInt(e.target.value, 10);
                              setRangePadding(p);
                              const endNum = rangeStartNum + (rangeCount - 1) * Math.max(1, rangeStep);
                              const padded = p > 0 ? String(endNum).padStart(p, "0") : String(endNum);
                              setRangeStartCode(`${rangePrefix}${String(rangeStartNum).padStart(p, "0")}${rangeSuffix}`);
                              setRangeLastCode(`${rangePrefix}${padded}${rangeSuffix}`);
                            }}
                            aria-label="Minimum digits padding"
                            className={`w-full px-2 py-1.5 text-xs rounded-lg border outline-none font-medium cursor-pointer ${
                              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                            }`}
                          >
                            <option value="0">None (1, 2, ...)</option>
                            <option value="2">2 Digits (01, 02)</option>
                            <option value="3">3 Digits (001, 002)</option>
                            <option value="4">4 Digits (0001, 0002)</option>
                            <option value="5">5 Digits (00001)</option>
                            <option value="6">6 Digits (000001)</option>
                            <option value="8">8 Digits (EAN-8)</option>
                            <option value="12">12 Digits (EAN-13/UPC)</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="bulk-range-step-select" className={`block text-[9px] font-bold uppercase tracking-wider mb-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                            Step Increment
                          </label>
                          <select
                            id="bulk-range-step-select"
                            value={rangeStep}
                            onChange={(e) => {
                              const s = parseInt(e.target.value, 10);
                              setRangeStep(s);
                              const endNum = rangeStartNum + (rangeCount - 1) * s;
                              const padded = rangePadding > 0 ? String(endNum).padStart(rangePadding, "0") : String(endNum);
                              setRangeLastCode(`${rangePrefix}${padded}${rangeSuffix}`);
                            }}
                            aria-label="Serial step increment"
                            className={`w-full px-2 py-1.5 text-xs rounded-lg border outline-none font-medium cursor-pointer ${
                              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                            }`}
                          >
                            <option value="1">+1 (Sequential)</option>
                            <option value="2">+2 (Every 2nd)</option>
                            <option value="5">+5</option>
                            <option value="10">+10</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Real-time Live Sequence Preview Banner */}
                  <div className={`p-3.5 rounded-xl border text-xs ${
                    isDarkMode ? "bg-slate-950/80 border-slate-800" : "bg-slate-50 border-slate-200"
                  }`}>
                    <div className="flex items-center justify-between flex-wrap gap-1 mb-1.5">
                      <span className="font-extrabold text-blue-500 uppercase tracking-wider text-[10px]">
                        ✨ Sequence Preview ({rangeCount} Barcodes Total)
                      </span>
                      {isRetailFormat && (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full font-bold text-[9px]">
                          🛡️ Auto Modulo-10 Checksum Active
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] truncate text-slate-700 dark:text-slate-300">
                      {previewSamples.join(", ")}
                      {lastPreviewSample && ` ... ${lastPreviewSample}`}
                    </div>
                  </div>

                  {/* Direct Action Buttons for Range */}
                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    <button
                      id="bulk-range-generate-btn"
                      type="button"
                      onClick={() => handleGenerateSequentialBulk()}
                      disabled={isGeneratingBulk}
                      className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isGeneratingBulk ? (
                        <span>⚙️ Generating Batch...</span>
                      ) : (
                        <span>⚡ Generate {rangeCount} Sequential Barcodes</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateSequentialBulk(100)}
                      disabled={isGeneratingBulk}
                      className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
                      title="1-Click Generate exactly 100 sequential barcodes"
                    >
                      ⚡ 100 Now
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateSequentialBulk(200)}
                      disabled={isGeneratingBulk}
                      className="py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
                      title="1-Click Generate exactly 200 sequential barcodes"
                    >
                      🚀 200 Now
                    </button>

                    <button
                      type="button"
                      onClick={handleSyncRangeToManualText}
                      className={`py-3 px-3.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isDarkMode ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-850" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                      }`}
                      title="Copy generated list into manual textarea"
                    >
                      📋 Copy to List
                    </button>
                  </div>
                </div>
              ) : (
                /* Manual Custom Textarea Mode */
                <div className="space-y-3 animate-fade">
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="bulk-manual-textarea" className={`block text-[10px] font-bold uppercase tracking-wider ${
                      isDarkMode ? "text-slate-350" : "text-slate-650"
                    }`}>
                      Type or Paste Barcode Lines (one per line, or comma-separated)
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => csvFileInputRef.current?.click()}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all shadow-xs active:scale-95"
                        title="Upload CSV / TSV file of barcodes and automatically populate textarea"
                      >
                        <span>📁</span> Upload CSV
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadSampleCsv}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                          isDarkMode ? "bg-slate-900 border-slate-700 text-slate-400 hover:text-white" : "bg-white border-slate-300 text-slate-600 hover:text-slate-900"
                        }`}
                        title="Download sample CSV template"
                      >
                        <span>📥</span> Template
                      </button>
                      <span className="text-slate-400 text-[10px]">•</span>
                      <button
                        type="button"
                        onClick={() => {
                          const list = generateSequentialBarcodeList("PROD-", 1, 100, 1, 4, "", bulkFormat);
                          setBulkInputText(list.join("\n"));
                          showToast("⚡ Inserted 100 sample sequential codes!");
                        }}
                        className="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer"
                      >
                        + 100
                      </button>
                      <span className="text-slate-400 text-[10px]">•</span>
                      <button
                        type="button"
                        onClick={() => {
                          const list = generateSequentialBarcodeList("PROD-", 1, 200, 1, 4, "", bulkFormat);
                          setBulkInputText(list.join("\n"));
                          showToast("🚀 Inserted 200 sample sequential codes!");
                        }}
                        className="text-[10px] font-bold text-purple-500 hover:underline cursor-pointer"
                      >
                        + 200
                      </button>
                      <span className="text-slate-400 text-[10px]">•</span>
                      <button
                        type="button"
                        onClick={() => setBulkInputText("")}
                        className="text-[10px] font-bold text-rose-500 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <textarea
                      id="bulk-manual-textarea"
                      value={bulkInputText}
                      onChange={(e) => setBulkInputText(e.target.value)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingCsv(true);
                      }}
                      onDragLeave={() => setIsDraggingCsv(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingCsv(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handleCsvFileUpload(e.dataTransfer.files[0]);
                        }
                      }}
                      aria-label="Bulk barcode lines input"
                      className={`w-full h-44 p-4 rounded-xl border text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono leading-relaxed resize-y ${
                        isDraggingCsv 
                          ? "border-emerald-500 ring-2 ring-emerald-500/50 bg-emerald-500/5" 
                          : isDarkMode ? "bg-slate-950 border-slate-850 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                      placeholder="PROD-0001&#10;PROD-0002&#10;PROD-0003&#10;or write range like: 1..200&#10;or drop a CSV / TSV / Excel (.xlsx) file here..."
                    ></textarea>
                    {isDraggingCsv && (
                      <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-xs border-2 border-dashed border-emerald-500 rounded-xl flex items-center justify-center pointer-events-none">
                        <span className="text-xs font-extrabold text-emerald-400 bg-black/80 px-3 py-1.5 rounded-lg shadow-lg">
                          📂 Drop your CSV or Excel (.xlsx) file here to auto-import barcodes
                        </span>
                      </div>
                    )}
                  </div>
                  <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-500 font-medium"}`}>
                    💡 Tip: Click <strong>Upload CSV / Excel</strong> or drag and drop your .xlsx or .csv spreadsheet file. Supports barcode headers, custom columns, and range syntax like <code className="font-bold">1..200</code>!
                  </p>
                </div>
              )}
            </div>

            {/* Quick configurations sidebar element */}
            <div className="md:col-span-4 space-y-4">
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                  isDarkMode ? "text-slate-350" : "text-slate-650"
                }`}>
                  Symbology Format (18+ Standard Types)
                </label>
                <button
                  id="bulk-format-selector-btn"
                  type="button"
                  onClick={() => setIsBulkTypeModalOpen(true)}
                  className={`w-full border rounded-xl px-3.5 py-3 text-left flex justify-between items-center transition-all cursor-pointer duration-300 ${
                    isDarkMode 
                      ? "bg-slate-950 border-slate-800 text-white hover:border-slate-700" 
                      : "bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300 shadow-xs"
                  }`}
                  aria-label="Select bulk barcode type" 
                >
                  <div>
                    <span className="font-bold text-xs uppercase block">
                      {BARCODE_TYPES.find((t) => t.id === bulkFormat)?.name || bulkFormat}
                    </span>
                    <span className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      {["QR", "PDF417", "DATAMATRIX", "AZTEC"].includes(bulkFormat) ? "2D Matrix Symbology" : "1D Linear Symbology"}
                    </span>
                  </div>
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </button>
              </div>

              {/* Format Information Card */}
              <div className={`p-3.5 rounded-xl border text-[10px] space-y-1 ${
                isDarkMode ? "bg-slate-950/60 border-slate-850 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-600"
              }`}>
                <p className="font-bold text-blue-500 uppercase tracking-wide">
                  Active Symbology Specs:
                </p>
                <p>
                  Format: <span className="font-bold text-slate-900 dark:text-white">{bulkFormat}</span>
                </p>
                <p>
                  Export Resolution: <span className="font-bold text-slate-900 dark:text-white">{bulkScaleFactor}x Density PNG</span>
                </p>
                <p>
                  Text Labels: <span className="font-bold text-slate-900 dark:text-white">{bulkDisplayValue ? "Enabled" : "Hidden"}</span>
                </p>
              </div>

              <div className="pt-2">
                <button
                  id="bulk-convert-btn"
                  type="button"
                  onClick={bulkInputMode === "range" ? () => handleGenerateSequentialBulk() : handleGenerateBulk}
                  disabled={isGeneratingBulk}
                  className="w-full font-bold cursor-pointer transition-all duration-300 transform active:scale-95 text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20"
                >
                  {isGeneratingBulk ? (
                    <span>⚙️ Rendering Cards...</span>
                  ) : (
                    <span>🚀 Convert to Batch Cards ({bulkInputMode === "range" ? rangeCount : "Custom"})</span>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Visual outputs grid cards wrapper */}
        {bulkCodes.length > 0 && (
          <div className="space-y-4 animate-fade md:pt-4">
            {/* Status & Action Bar */}
            <div className="bg-blue-600/10 px-3 sm:px-4 py-3.5 rounded-xl border border-blue-500/20 space-y-3 min-w-0 max-w-full">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3 min-w-0">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className="text-xs font-bold text-blue-500">
                    ✅ Batch containing {bulkCodes.length} rendering cards loaded successfully!
                  </span>
                  {zipProgress && (
                    <span className="text-[10px] px-2.5 py-1 bg-blue-600 text-white rounded-full font-bold animate-pulse">
                      {zipProgress.label || "Packaging"} {zipProgress.current} / {zipProgress.total}...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <button
                    id="bulk-export-xlsx-btn"
                    type="button"
                    onClick={handleExportBulkXlsx}
                    className="min-h-[44px] px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                    title="Export input data, symbology types, and generated file names as a real Excel (.xlsx) workbook"
                  >
                    <span>📗</span> Export .xlsx
                  </button>
                  <button
                    id="bulk-export-csv-btn"
                    type="button"
                    onClick={handleExportBulkCsv}
                    className="min-h-[44px] px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                    title="Export input data, symbology types, and generated file names as a CSV spreadsheet"
                  >
                    <span>📊</span> Export CSV
                  </button>
                  <button
                    id="bulk-download-zip-btn"
                    type="button"
                    onClick={handleDownloadAllAsZip}
                    disabled={Boolean(zipProgress)}
                    className="min-h-[44px] px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                    title="Download all generated PNG barcodes packaged in a single ZIP file"
                  >
                    <span>📦</span> PNG ZIP ({bulkCodes.length})
                  </button>
                  <button
                    id="bulk-download-svg-zip-btn"
                    type="button"
                    onClick={handleDownloadAllAsSvgZip}
                    disabled={Boolean(zipProgress)}
                    className="min-h-[44px] px-4 py-2 bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                    title="Download infinite-resolution True Vector SVG files packaged inside a ZIP archive"
                  >
                    <span>📐</span> Vector SVG ZIP ({bulkCodes.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadAllBulk}
                    className="min-h-[44px] px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer shadow-sm transition-colors"
                    title="Download items individually"
                  >
                    📥 Individual PNGs
                  </button>
                  <button
                    id="bulk-clear-batch-btn"
                    type="button"
                    onClick={() => {
                      setBulkCodes([]);
                      setBulkFilterQuery("");
                      showToast("Batch cleared");
                    }}
                    className="min-h-[44px] px-3 py-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-colors"
                    title="Clear current batch"
                  >
                    ✕ Clear
                  </button>
                </div>
              </div>

              {/* Multi-Page A4 PDF Sticker Booklet Row */}
              <div className={`pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0 ${
                isDarkMode ? "border-slate-800/80" : "border-blue-500/20"
              }`}>
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
                    isDarkMode ? "text-slate-300" : "text-slate-700"
                  }`}>
                    📄 A4 PDF Sticker Booklet:
                  </span>
                  <select
                    aria-label="Select A4 PDF sticker booklet grid layout"
                    value={bulkA4Preset}
                    onChange={(e) => setBulkA4Preset(e.target.value as BulkA4GridPresetId)}
                    className={`min-h-[44px] px-3 py-1.5 text-xs font-semibold rounded-lg border outline-none cursor-pointer max-w-full ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-700 text-slate-100"
                        : "bg-white border-slate-300 text-slate-800"
                    }`}
                  >
                    {BULK_A4_GRID_PRESET_LIST.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label} — {preset.description}
                      </option>
                    ))}
                  </select>
                  <label className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-2 cursor-pointer select-none ${
                    isDarkMode
                      ? "bg-slate-900/70 border-slate-700 text-slate-300"
                      : "bg-white border-slate-300 text-slate-700"
                  }`}>
                    <input
                      type="checkbox"
                      checked={bulkPdfCutGuides}
                      onChange={(e) => setBulkPdfCutGuides(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                    Cut Guides
                  </label>
                  {customLabelTag.trim() && !retailSticker.enabled && (
                    <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium truncate max-w-[220px] ${
                      isDarkMode
                        ? "bg-slate-900/80 border-slate-700 text-amber-300"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`} title={customLabelTag.trim()}>
                      🏷️ Tag: {customLabelTag.trim()}
                    </span>
                  )}
                  {retailSticker.enabled && (
                    <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-bold truncate max-w-[260px] ${
                      isDarkMode
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                        : "bg-emerald-50 border-emerald-300 text-emerald-800"
                    }`} title="Retail Sticker Mode active for Bulk A4 PDF">
                      Retail Sticker: {[retailSticker.productTitle, retailSticker.mrp ? formatRetailMrp(retailSticker.mrp, retailSticker.currency, "unicode") : ""].filter(Boolean).join(" • ") || "Enabled"}
                    </span>
                  )}
                </div>

                <button
                  id="bulk-download-a4-pdf-btn"
                  type="button"
                  onClick={handleDownloadBulkA4Pdf}
                  disabled={Boolean(zipProgress)}
                  className="min-h-[44px] w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-[11px] font-bold uppercase tracking-wide rounded-lg cursor-pointer shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  title="Export all generated barcodes as a paginated multi-page A4 PDF sticker booklet"
                >
                  <span>🖨️</span> Download A4 PDF Booklet ({bulkCodes.length})
                </button>
              </div>
            </div>

            {/* Filter and Pagination Controls for large 100-200 batches */}
            <div className={`p-3 rounded-xl border flex justify-between items-center flex-wrap gap-3 ${
              isDarkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200 shadow-xs"
            }`}>
              <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-xs">
                <label htmlFor="bulk-filter-input" className="sr-only">Filter batch by code</label>
                <input
                  id="bulk-filter-input"
                  type="text"
                  value={bulkFilterQuery}
                  onChange={(e) => {
                    setBulkFilterQuery(e.target.value);
                    setBulkPage(1);
                  }}
                  placeholder="🔍 Filter batch by code..."
                  aria-label="Filter batch by code"
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border outline-none font-mono ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-300 text-slate-800"
                  }`}
                />
                {bulkFilterQuery && (
                  <button
                    type="button"
                    onClick={() => setBulkFilterQuery("")}
                    aria-label="Clear batch filter"
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`text-[11px] font-bold ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                  Showing {filteredCodes.length === 0 ? 0 : (bulkPage - 1) * effectivePerPage + 1} -{" "}
                  {Math.min(bulkPage * effectivePerPage, filteredCodes.length)} of {filteredCodes.length} barcodes
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setBulkPage((p) => Math.max(1, p - 1))}
                      disabled={bulkPage <= 1}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                        bulkPage <= 1
                          ? "opacity-40 cursor-not-allowed"
                          : isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                      }`}
                    >
                      ◀ Prev
                    </button>
                    <span className="px-2 font-mono font-bold text-[10px]">
                      {bulkPage}/{totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBulkPage((p) => Math.min(totalPages, p + 1))}
                      disabled={bulkPage >= totalPages}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                        bulkPage >= totalPages
                          ? "opacity-40 cursor-not-allowed"
                          : isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                      }`}
                    >
                      Next ▶
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setBulkPerPage(bulkPerPage === 0 ? 40 : 0);
                    setBulkPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    bulkPerPage === 0
                      ? "bg-blue-600 text-white border-blue-600"
                      : isDarkMode ? "border-slate-700 text-slate-400 hover:text-white" : "border-slate-300 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {bulkPerPage === 0 ? "Paginate (40/page)" : `Show All (${filteredCodes.length})`}
                </button>
              </div>
            </div>

            {/* Progressive Responsive Bulk Cards Grid (1 col mobile -> 2 col sm -> 3 col lg -> 4 col xl, zero overflow) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full max-w-full min-w-0 items-stretch">
              {displayedCodes.map((code) => (
                <BulkItemCard
                  key={code.id}
                  data={code.data}
                  type={code.type}
                  isDarkMode={isDarkMode}
                  onDownload={() => downloadBulkItem(code.data, code.type)}
                  onOpenStudio={() => {
                    setIsAutoDetectEnabled(false);
                    setCurrentType(code.type);
                    setUserInput(code.data);
                    navigate(FORMAT_ROUTE_MAP[code.type] || "/");
                    showToast(`🔄 Loaded "${code.data}" in Studio!`);
                  }}
                />
              ))}
            </div>

            {/* Bottom Pagination controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setBulkPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 300, behavior: "smooth" });
                  }}
                  disabled={bulkPage <= 1}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    bulkPage <= 1
                      ? "opacity-40 cursor-not-allowed"
                      : isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white" : "bg-slate-200 hover:bg-slate-300 text-slate-800"
                  }`}
                >
                  ◀ Previous Page
                </button>
                <span className="text-xs font-mono font-bold px-3">
                  Page {bulkPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBulkPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 300, behavior: "smooth" });
                  }}
                  disabled={bulkPage >= totalPages}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    bulkPage >= totalPages
                      ? "opacity-40 cursor-not-allowed"
                      : isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white" : "bg-slate-200 hover:bg-slate-300 text-slate-800"
                  }`}
                >
                  Next Page ▶
                </button>
              </div>
            )}
          </div>
        )}

        {/* Settings Modal for Bulk Generator */}
        {isBulkSettingsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade max-w-[100vw] overflow-x-clip box-border" onClick={() => setIsBulkSettingsModalOpen(false)}>
            <div 
              className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-5 sm:p-6 border shadow-2xl space-y-4 sm:space-y-5 transition-all ${
                isDarkMode ? "bg-slate-900 border-slate-750 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="bulk-settings-title"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-800/50 dark:border-slate-800">
                <h3 id="bulk-settings-title" className="font-extrabold text-base flex items-center gap-2">
                  <span>⚙️</span> Bulk Batch Settings
                </h3>
                <button
                  onClick={() => setIsBulkSettingsModalOpen(false)}
                  className={`relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    isDarkMode ? "text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-750" : "text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200"
                  }`}
                  aria-label="Close bulk batch settings"
                  title="Close bulk batch settings"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Setting 1: Auto-detect format per line */}
                <div className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}>
                  <div>
                    <label htmlFor="bulk-autodetect-switch" className="text-xs font-bold block">Auto-detect format per line</label>
                    <span className={`text-[10px] block mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      Automatically assign QR for URLs, EAN13 for 13 digits, UPC for 12 digits
                    </span>
                  </div>
                  <button
                    id="bulk-autodetect-switch"
                    type="button"
                    onClick={() => setBulkAutoDetect(!bulkAutoDetect)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                      bulkAutoDetect ? "bg-blue-600" : "bg-slate-700"
                    }`}
                    role="switch"
                    aria-checked={bulkAutoDetect}
                    aria-label="Auto-detect format per line"
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      bulkAutoDetect ? "translate-x-5" : "translate-x-0"
                    }`} />
                  </button>
                </div>

                {/* Setting 2: Global scale factor */}
                <div className={`p-3.5 rounded-xl border space-y-2 ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}>
                  <div className="flex justify-between items-center">
                    <label htmlFor="bulk-scale-slider" className="text-xs font-bold">Global Scale Factor (Resolution)</label>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-600/10 text-blue-500 border border-blue-500/20">
                      {bulkScaleFactor}x
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 select-none" aria-hidden="true">1x</span>
                    <input 
                      id="bulk-scale-slider"
                      type="range"
                      min="1"
                      max="5"
                      step="0.5"
                      value={bulkScaleFactor}
                      onChange={(e) => setBulkScaleFactor(parseFloat(e.target.value))}
                      aria-label="Global Scale Factor Resolution"
                      className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-xs font-bold text-slate-400 select-none" aria-hidden="true">5x</span>
                  </div>
                </div>

                {/* Setting 3: Display human readable text */}
                <div className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}>
                  <div>
                    <label htmlFor="bulk-display-text-switch" className="text-xs font-bold block">Display Text Below Barcode</label>
                    <span className={`text-[10px] block mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      Include raw character string labels below code bars
                    </span>
                  </div>
                  <button
                    id="bulk-display-text-switch"
                    type="button"
                    onClick={() => setBulkDisplayValue(!bulkDisplayValue)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                      bulkDisplayValue ? "bg-blue-600" : "bg-slate-700"
                    }`}
                    role="switch"
                    aria-checked={bulkDisplayValue}
                    aria-label="Display Text Below Barcode"
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      bulkDisplayValue ? "translate-x-5" : "translate-x-0"
                    }`} />
                  </button>
                </div>

                {/* Setting 4: Custom export filename prefix */}
                <div className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}>
                  <label htmlFor="bulk-custom-prefix-input" className="text-xs font-bold block">Custom Output Filename Prefix</label>
                  <input
                    id="bulk-custom-prefix-input"
                    type="text"
                    value={bulkCustomPrefix}
                    onChange={(e) => setBulkCustomPrefix(e.target.value)}
                    placeholder="e.g. BATCH_01_"
                    aria-label="Custom Output Filename Prefix"
                    className={`w-full px-3 py-2 text-xs rounded-lg border outline-none font-mono ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                  <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Prepend custom identifier prefix to ZIP files, PNG images, and CSV exports.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsBulkSettingsModalOpen(false);
                    showToast("⚙️ Bulk settings applied!");
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-md transition-all active:scale-95"
                >
                  Save & Apply Settings
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <React.Suspense fallback={null}>
            <WarehouseSkuGenerator
              isDarkMode={isDarkMode}
              onSendBatchToBulk={(skus, targetFormat) => {
                setBulkFormat(targetFormat);
                setBulkInputMode("manual");
                setBulkInputText(skus.join("\n"));
                showToast(`📦 Loaded ${skus.length} warehouse SKUs (${targetFormat}) into Bulk Queue!`);
              }}
              onLoadSingleSkuInStudio={(sku, targetFormat) => {
                setCurrentType(targetFormat);
                setUserInput(sku);
                navigate("/");
                showToast(`🏷️ Opened SKU ${sku} in Single Studio!`);
              }}
              showToast={showToast}
            />
          </React.Suspense>
        </div>

        {/* Symbology & Batch Engine AEO Specification Card */}
        <React.Suspense fallback={null}>
          <SymbologyAeoCard
            currentPath="/bulk-barcode-generator"
            currentType={bulkFormat}
            currentData={rangeStartCode || "PROD-0001"}
            isDarkMode={isDarkMode}
            navigate={navigate}
            showToast={showToast}
          />
        </React.Suspense>

        {/* Responsive Ad Placement on Bulk Generator Page */}
        {isNonCriticalReady && (
          <React.Suspense fallback={null}>
            <AdsterraResponsiveBanner className="mt-8" onNavigateInternal={navigate} />
          </React.Suspense>
        )}
      </div>
    );
  };

  // 2B. SAVED PROJECTS & FAVORITES VAULT VIEW
  const renderProjectsPage = () => {
    return (
      <React.Suspense fallback={<div className="p-12 text-center text-slate-400 font-medium">Loading Saved Projects Vault...</div>}>
        <ProjectsDashboard
          isDarkMode={isDarkMode}
          projects={savedProjects}
          currentDraft={{
            data: userInput.trim() || getDefaultSeedForFormat(currentType),
            type: currentType,
            foregroundColor,
            backgroundColor,
            scaleFactor,
            displayValue,
            qrErrorCorrectionLevel,
            qrFrameStyle,
            qrFrameText,
            customLabelTag: customLabelTag.trim().slice(0, 64),
            retailSticker: hasRetailStickerData(retailSticker) || retailSticker.enabled ? retailSticker : undefined,
          }}
          vaultStatus={{
            enabled: isVaultLockEnabled,
            locked: isVaultLocked,
            cryptoSupported: isSubtleCryptoAvailable(),
            itemCount: vaultMeta.itemCount,
            updatedAt: vaultMeta.updatedAt,
          }}
          onEnableVaultLock={handleEnableVaultLock}
          onUnlockVault={handleUnlockVault}
          onLockVault={handleLockVault}
          onChangeVaultPassword={handleChangeVaultPassword}
          onDisableVaultLock={handleDisableVaultLock}
          onResetLockedVault={handleResetLockedVault}
          onSaveProject={handleSaveProject}
          onLoadProject={handleLoadSavedProject}
          onToggleFavorite={handleToggleFavoriteProject}
          onRenameProject={handleRenameSavedProject}
          onDeleteProject={handleDeleteSavedProject}
          onSendToBulk={(items) => {
            const lines = items.map((i) => i.data).join("\n");
            setBulkInputMode("manual");
            setBulkInputText(lines);
            navigate("/bulk-barcode-generator");
            showToast(`📥 Loaded ${items.length} project(s) into Bulk Batch Creator!`);
          }}
          onImportProjects={handleImportSavedProjects}
          showToast={showToast}
        />
      </React.Suspense>
    );
  };

  // 3. EDITORIAL KNOWLEDGE BASE BLOG VIEW
  const renderBlogPage = (path: string) => {
    return (
      <React.Suspense fallback={<div className="p-12 text-center text-slate-400 font-medium">Loading Editorial Guide...</div>}>
        <BlogSystem
          path={path}
          isDarkMode={isDarkMode}
          navigate={navigate}
          showToast={showToast}
        />
      </React.Suspense>
    );
  };

  // 4. INTERACTIVE STATIC POLICY & REVIEWS PAGES
  const renderStaticPage = (path: string) => {
    return (
      <React.Suspense fallback={<div className="p-12 text-center text-slate-400 font-medium">Loading Resource...</div>}>
        <StaticPages
          path={path}
          isDarkMode={isDarkMode}
          navigate={navigate}
          showToast={showToast}
          customReviews={customReviews}
          setCustomReviews={setCustomReviews}
          reviewCount={reviewCount}
          setReviewCount={setReviewCount}
          avgRating={avgRating}
          setAvgRating={setAvgRating}
        />
      </React.Suspense>
    );
  };

  const getProgrammaticButtonClass = (type: string) => {
    const isActive = currentType === type;
    if (isDarkMode) {
      return `px-2.5 py-1 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-all border ${
        isActive 
          ? "bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20" 
          : "bg-slate-900/80 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700"
      }`;
    } else {
      return `px-2.5 py-1 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-all border ${
        isActive 
          ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20" 
          : "bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-300 hover:border-slate-400"
      }`;
    }
  };

  return (
    <div className={`min-h-screen w-full max-w-[100vw] overflow-x-clip font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between transition-colors duration-300 ${
      isDarkMode ? "bg-[#0b0f1a] text-[#f8fafc]" : "bg-[#f8fafc] text-[#0f172a] "
    }`}>
      {/* 1-Click Mobile App Download Banner with Small Size X Close Button */}
      <PWADownloadBanner onShowToast={showToast} />

      {/* Asynchronous Non-Blocking Script Loader & SEOHead (Deferred until after initial LCP frame or first interaction) */}
      {isNonCriticalReady && (
        <React.Suspense fallback={null}>
          <ScriptLoader currentPath={currentPath} />
          <SEOHead currentPath={currentPath} />
          <OfflineReadyIndicator />
        </React.Suspense>
      )}
      
      {/* Header element */}
      <header className="premium-header sticky top-0 z-50 w-full max-w-[100vw] min-w-0 box-border overflow-x-clip" role="banner">
        <div className="max-w-6xl w-full max-w-[100vw] mx-auto flex items-center justify-between gap-1 sm:gap-2 px-2.5 sm:px-6 py-2 sm:py-3 animate-fade-in min-w-0 box-border">
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 max-w-[100vw] flex-1">
                <div 
                  onClick={handleLogoTap} 
                  className="shield-logo shadow-md shrink-0 animate-pulse cursor-pointer select-none" 
                  aria-label="Barcoder Pro Logo"
                >
                  B
                </div>
                <div className="min-w-0 max-w-[100vw] flex-1">
                    <div className="font-display font-black text-[13px] sm:text-xl md:text-2xl tracking-tight leading-none uppercase truncate text-[#0f172a]">BarcoderPro</div>
                    <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider mt-0.5 truncate text-slate-700">Free &amp; Privacy-First Barcode Maker</p>
                </div>
            </div>
            
            {/* Day / Night dynamic switcher & Referral controls - Clean compact design */}
            <div className="flex items-center justify-end gap-1 sm:gap-2 min-w-0 max-w-[100vw] shrink-0">

                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 min-h-[44px] shadow-sm ${
                    isDarkMode
                      ? "bg-slate-800/80 hover:bg-slate-700 text-blue-400 border-slate-700"
                      : "bg-white hover:bg-slate-100 text-blue-600 border-slate-300"
                  }`}
                  title="Quick Command Palette (Ctrl+K)"
                  aria-label="Open Studio Command Palette"
                >
                  <span className="text-xs">⌘</span>
                  <span>Commands</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsReferralModalOpen(true)}
                  className={`flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1 rounded-full border transition-all text-[10px] sm:text-[11px] font-bold select-none cursor-pointer whitespace-nowrap shrink-0 min-w-[44px] min-h-[44px] shadow-sm ${
                    isDarkMode
                      ? "bg-slate-800/80 hover:bg-slate-700 text-amber-300 border-slate-700"
                      : "bg-white hover:bg-slate-100 text-amber-700 border-slate-300"
                  }`}
                  title="Share & Refer (Rewards Coming Soon)"
                  aria-label="Share and Refer"
                >
                  <span aria-hidden="true">🎁</span>
                  <span className="hidden sm:inline">Refer</span>
                </button>

                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full border transition-all text-[10px] sm:text-[11px] font-bold select-none cursor-pointer whitespace-nowrap shrink-0 min-w-[44px] max-w-[100vw] min-h-[44px] shadow-sm justify-center ${
                    isDarkMode 
                      ? "bg-slate-800/80 hover:bg-slate-700 text-amber-400 border-slate-700" 
                      : "bg-white hover:bg-slate-100 text-[#0f172a] border-slate-300"
                  }`}
                  aria-label="Toggle Night/Day Mode"
                >
                  <span aria-hidden="true">{isDarkMode ? "☀️" : "🌙"}</span>
                  <span className="hidden min-[380px]:inline">{isDarkMode ? "Day" : "Night"}</span>
                </button>
                <div className="hidden sm:flex bg-black/30 backdrop-blur-sm px-2 py-1 rounded-full border border-white/20 items-center gap-1 shrink-0 min-w-0 max-w-[100vw] min-h-[34px]" title="System Status: Operational & Verified" role="status" aria-label="System Status: Operational and Verified">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_5px_#2dd4bf]" aria-hidden="true"></span>
                </div>
            </div>
        </div>
      </header>
 
      {/* Unclipped Desktop Outer Side Rail Ad Slots (Zero content squeeze, deferred past initial paint) */}
      {isNonCriticalReady && (
        <React.Suspense fallback={null}>
          <AdsterraSideRail side="left" onNavigateInternal={navigate} />
          <AdsterraSideRail side="right" onNavigateInternal={navigate} />
        </React.Suspense>
      )}

      {/* Main page content body */}
      <main className="max-w-6xl w-full min-w-0 mx-auto px-3 sm:px-6 py-5 sm:py-8 flex-1" role="main">
        
        {/* Dynamic Responsive Sub-header Switcher: 2x2 Grid on Mobile, Flex on Desktop */}
        <div className="grid grid-cols-2 md:flex md:flex-wrap md:justify-center items-center gap-1.5 sm:gap-2.5 mb-5 sm:mb-6 select-none px-1 max-w-xl md:max-w-full mx-auto">
            <button 
              onClick={() => navigate("/")} 
              className={`min-h-[44px] px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
                currentPath === "/" || (currentPath.endsWith("-generator") && !["/barcode-scanner", "/bulk-barcode-generator"].includes(currentPath))
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]" 
                  : isDarkMode ? "bg-slate-900/80 border border-slate-800 text-slate-300 hover:bg-slate-800" : "bg-slate-200 text-slate-800 hover:bg-slate-300"
              }`}
            >
              <span>📊</span>
              <span>SINGLE GENERATOR</span>
            </button>
            <button 
              onClick={() => navigate("/bulk-barcode-generator")} 
              className={`min-h-[44px] px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
                currentPath === "/bulk-barcode-generator" 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]" 
                  : isDarkMode ? "bg-slate-900/80 border border-slate-800 text-slate-300 hover:bg-slate-800" : "bg-slate-200 text-slate-800 hover:bg-slate-300"
              }`}
            >
              <span>📦</span>
              <span>BULK CREATOR</span>
            </button>
            <button 
              onClick={() => navigate("/barcode-scanner")} 
              className={`min-h-[44px] px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
                currentPath === "/barcode-scanner" 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]" 
                  : isDarkMode ? "bg-slate-900/80 border border-slate-800 text-slate-300 hover:bg-slate-800" : "bg-slate-200 text-slate-800 hover:bg-slate-300"
              }`}
            >
              <span>📷</span>
              <span>SCANNER LENS</span>
            </button>
            <button 
              onClick={() => navigate("/saved-projects")} 
              className={`min-h-[44px] px-2.5 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 min-w-0 ${
                isProjectsPath(currentPath)
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]" 
                  : isDarkMode ? "bg-slate-900/80 border border-slate-800 text-amber-300 hover:bg-slate-800" : "bg-slate-200 text-slate-800 hover:bg-slate-300"
              }`}
            >
              <span className="shrink-0">⭐</span>
              <span className="min-w-0 truncate">SAVED PROJECTS</span>
              {isVaultLockEnabled && isVaultLocked ? (
                <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                  isProjectsPath(currentPath) ? "bg-white/25 text-white" : "bg-amber-500/20 text-amber-400"
                }`}>
                  Locked{vaultMeta.itemCount > 0 ? ` (${vaultMeta.itemCount})` : ""}
                </span>
              ) : isVaultLockEnabled && !isVaultLocked ? (
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black flex items-center gap-1 ${
                  isProjectsPath(currentPath) ? "bg-emerald-500/30 text-emerald-200" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse"
                }`} title="Projects Vault Auto-Lock Countdown">
                  <span>⏳</span>
                  <span>{Math.floor(vaultTimeRemaining / 60)}:{String(vaultTimeRemaining % 60).padStart(2, '0')}</span>
                </span>
              ) : (
                savedProjects.length > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                    isProjectsPath(currentPath) ? "bg-white/25 text-white" : "bg-amber-500/20 text-amber-400"
                  }`}>
                    {savedProjects.length}
                  </span>
                )
              )}
            </button>
        </div>

        {isScannerPath(currentPath) ? (
          renderScannerPage()
        ) : isBulkPath(currentPath) ? (
          renderBulkGeneratorPage()
        ) : isProjectsPath(currentPath) ? (
          renderProjectsPage()
        ) : isStaticPath(currentPath) ? (
          renderStaticPage(currentPath)
        ) : isBlogPath(currentPath) ? (
          renderBlogPage(currentPath)
        ) : currentPath === "/developer-sdk" || currentPath === "/sdk" ? (
          <React.Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-400">Loading Developer SDK Docs...</div>}>
            <DeveloperSdkDocs isDarkMode={isDarkMode} onNavigate={navigate} showToast={showToast} />
          </React.Suspense>
        ) : currentPath === "/sku-generator" ? (
          <React.Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-400">Loading SKU Generator...</div>}>
            <WarehouseSkuGenerator
              isDarkMode={isDarkMode}
              onSendBatchToBulk={(skus, targetFormat) => {
                setBulkFormat(targetFormat);
                setBulkInputMode("manual");
                setBulkInputText(skus.join("\n"));
                navigate("/bulk-barcode-generator");
                showToast(`📦 Loaded ${skus.length} warehouse SKUs (${targetFormat}) into Bulk Creator!`);
              }}
              onLoadSingleSkuInStudio={(sku, targetFormat) => {
                setCurrentType(targetFormat);
                setUserInput(sku);
                navigate("/");
                showToast(`🏷️ Opened SKU ${sku} in Single Studio!`);
              }}
              showToast={showToast}
            />
          </React.Suspense>
        ) : isMultilingualOrUseCasePath(currentPath) ? (
          <React.Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-400">Loading Regional Barcode Guide...</div>}>
            <MultilingualSeoHub
              currentPath={currentPath}
              isDarkMode={isDarkMode}
              onNavigate={navigate}
              onLaunchWithPreset={(targetPath, formatType, sampleData) => {
                if (formatType) setCurrentType(formatType);
                if (sampleData) setUserInput(sampleData);
                navigate(targetPath);
              }}
            />
          </React.Suspense>
        ) : !isHomeOrFormatPath(currentPath) ? (
          renderStaticPage(currentPath)
        ) : (
          <>
            <div className="text-center mb-5 sm:mb-8 max-w-2xl mx-auto">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[#38bdf8] text-center tracking-tight leading-snug sm:leading-tight px-2">
                  {PATH_TO_FORMAT_MAP[currentPath] ? (
                    <>
                      Free {getSelectedTypeName().split(" (")[0]}{" "}
                      <span className="text-[#38bdf8]">
                        {currentType === "QR" ? "Maker" : "Barcode Generator"}
                      </span>
                    </>
                  ) : (
                    <>
                      Free Barcode &amp; QR Code Generator
                    </>
                  )}
                </h1>
                <p className={`text-[11px] sm:text-xs md:text-sm mt-2 sm:mt-3 px-3 sm:px-4 max-w-xl mx-auto leading-relaxed transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                  {PATH_TO_FORMAT_MAP[currentPath]
                    ? `Create ISO/GS1 compliant ${getSelectedTypeName()} graphics locally in your browser. Export crisp 300+ DPI PNG, vector SVG, or print-ready PDF labels instantly.`
                    : "Fast, professional barcode and QR code creator. Generate vector-quality labels for retail, e-commerce, and logistics instantly."}
                </p>
            </div>

            {/* Quick Link selection shortcuts — Semantic Crawlable Anchors matching screenshot */}
            <nav aria-label="Popular barcode formats" className="grid grid-cols-4 sm:flex sm:flex-wrap justify-center items-center gap-1.5 sm:gap-2 mb-6 max-w-3xl mx-auto px-1">
                {[
                  { path: "/code128-generator", type: "CODE128", label: "Code 128", aria: "Code 128 Generator" },
                  { path: "/qr-code-generator", type: "QR", label: "QR Code", aria: "QR Code Generator" },
                  { path: "/ean13-generator", type: "EAN13", label: "EAN-13", aria: "EAN-13 Generator" },
                  { path: "/upca-generator", type: "UPC", label: "UPC-A", aria: "UPC-A Generator" },
                  { path: "/gs1-barcode-generator", type: "GS1_128", label: "GS1-128", aria: "GS1-128 Generator" },
                  { path: "/pdf417-generator", type: "PDF417", label: "PDF417", aria: "PDF417 Generator" },
                  { path: "/datamatrix-generator", type: "DATAMATRIX", label: "Data Matrix", aria: "DataMatrix Generator" },
                  { path: "/code39-generator", type: "CODE39", label: "Code 39", aria: "Code 39 Generator" }
                ].map((linkItem) => (
                  <a
                    key={linkItem.path}
                    href={linkItem.path}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        navigate(linkItem.path);
                      }
                    }}
                    className={`${getProgrammaticButtonClass(linkItem.type)} no-underline cursor-pointer text-center truncate`}
                    aria-label={linkItem.aria}
                  >
                    {linkItem.label}
                  </a>
                ))}
            </nav>

        {/* Fully Responsive Layout Grid: Mobile/Tablet 1-column generator-first, Laptop/Desktop (lg/xl) 2-pane (7/5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start w-full max-w-full min-w-0">

            {/* COLUMN LEFT: Live Barcode Generator Console (takes 7 columns on laptop/desktop viewports) */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0 max-w-full">
                
                {/* Premium live barcode output controller */}
                <div className={`p-3 sm:p-5 lg:p-6 shadow-xl sm:shadow-2xl rounded-2rem relative border transition-all duration-300 min-w-0 max-w-full overflow-x-clip ${
                  isDarkMode 
                    ? "bg-[#0f172a]/90 backdrop-blur-md border-slate-800" 
                    : "bg-white border-slate-200"
                }`} id="generator">
                    {isLoading && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm rounded-2rem z-30 flex items-center justify-center">
                        <div className="loading-spinner"></div>
                      </div>
                    )}
                    
                    {/* Sticky live preview bar keeps barcode + scannability grade pinned while typing on mobile, tablet, laptop, and desktop */}
                    <div className={`sticky-preview-bar sticky top-[54px] sm:top-[72px] z-20 -mx-3 px-3 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 pt-1 pb-2.5 mb-3 sm:mb-4 border-b shadow-md transition-all rounded-t-2rem ${
                      isDarkMode
                        ? "bg-[#0f172a] border-slate-800 shadow-slate-950/60"
                        : "bg-white border-slate-200 shadow-slate-900/10"
                    }`}>
                      <div 
                        ref={barcodeCanvasWrapperRef}
                        className={`barcode-canvas-wrapper bg-white rounded-xl sm:rounded-2xl mb-2 transition-all duration-300 relative border border-slate-200 p-2 sm:p-3 ${
                          isPreviewAnimating ? "barcode-preview-animate" : ""
                        }`}
                        aria-label="Barcode Preview Area"
                      >
                        {/* Condition QR Code standard displays or canvas renders */}
                        <div className="w-full">
                          <div 
                            ref={qrContainerRef}
                            id="qrcode-canvas-wrapper"
                          style={{ display: currentType === "QR" && !isCameraActive ? "flex" : "none", margin: "auto" }} 
                          className={`justify-center flex-col items-center max-w-full overflow-hidden relative group p-1.5 sm:p-2.5 md:p-3 rounded-2xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:ring-2 hover:ring-blue-500/50 ${
                            isDraggingOverQR 
                              ? "border-blue-500 bg-blue-500/10 scale-[1.01]" 
                              : "border-transparent"
                          }`}
                          onDragOver={handleQRDragOver}
                          onDragLeave={handleQRDragLeave}
                          onDrop={handleQRDrop}
                        >
                          {/* One-Click Floating Action Button to Copy True Composite Framed QR SVG Markup */}
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const canvas = qrCanvasRef.current || getSelectedCanvas(true);
                              if (!canvas) {
                                showToast("⚠️ Generate a QR code first.");
                                return;
                              }
                              try {
                                const rawQrSvg = await buildTrueVectorSVG(canvas, false);
                                let finalSvg = rawQrSvg;
                                if (isFrameEnabled && qrFrameStyle !== "none") {
                                  const pad = Math.max(8, Math.min(36, qrFramePadding));
                                  const totalSize = 320 + pad * 2;
                                  const ctaText = (qrFrameText || "SCAN ME")
                                    .replace(/&/g, "&amp;")
                                    .replace(/</g, "&lt;")
                                    .replace(/>/g, "&gt;");
                                  const frameStroke = qrFrameColor || foregroundColor || "#0f172a";
                                  const frameBg = backgroundColor || "#ffffff";
                                  const extraFooterH = 38;
                                  finalSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalSize}" height="${totalSize + extraFooterH}" viewBox="0 0 ${totalSize} ${totalSize + extraFooterH}">
  <rect x="2" y="2" width="${totalSize - 4}" height="${totalSize + extraFooterH - 4}" rx="20" fill="${frameBg}" stroke="${frameStroke}" stroke-width="4" />
  <g transform="translate(${pad}, ${pad})">${rawQrSvg.replace(/^<\?xml[^>]*\?>/i, "")}</g>
  <rect x="${pad}" y="${totalSize - 4}" width="320" height="30" rx="8" fill="${frameStroke}" />
  <text x="${totalSize / 2}" y="${totalSize + 16}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="${frameBg}">${ctaText}</text>
</svg>`;
                                }
                                await navigator.clipboard.writeText(finalSvg);
                                setClipboardBadgeEvent({
                                  format: "SVG",
                                  barcodeType: currentType,
                                  payloadPreview: (userInput || "QR").trim().slice(0, 32),
                                  timestamp: Date.now(),
                                });
                                showToast("📋 Composite QR SVG markup copied to clipboard!");
                              } catch {
                                showToast("❌ Failed to copy SVG markup");
                              }
                            }}
                            className="absolute bottom-3 right-3 z-30 min-h-[34px] px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] shadow-md flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                            title="Copy composite vector QR SVG markup"
                            aria-label="Copy composite QR SVG markup"
                          >
                            <span>📋</span> Copy SVG
                          </button>
                          {/* Beautiful Drag & Drop Overlay */}
                          {isDraggingOverQR && (
                            <div className="absolute inset-0 bg-blue-600/95 backdrop-blur-sm rounded-2xl z-30 flex flex-col items-center justify-center p-4 text-center text-white pointer-events-none border-2 border-dashed border-white/50 m-1">
                              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-3 animate-bounce">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                              </div>
                              <p className="font-extrabold text-xs uppercase tracking-widest">Drop Image to Set Logo</p>
                              <p className="text-[10px] text-blue-100 mt-1 max-w-[200px]">Perfectly center and overlay your business branding icon onto this QR code!</p>
                            </div>
                          )}

                          {/* Interactive Frame & Padding Controls Overlay Bar with 44px Touch Targets */}
                          <div className="w-full flex items-center justify-between gap-1 sm:gap-2 px-2 py-1.5 mb-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800 text-xs text-slate-200 z-20 select-none shadow-md">
                            {/* Frame Toggle Switch with 44px touch area */}
                            <label 
                              htmlFor="qrFrameToggle"
                              className="qr-control-toggle flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors min-h-[44px] min-w-[44px] px-2 py-1 rounded-lg touch-manipulation select-none" 
                              title="Enable or disable the QR code frame style"
                            >
                              <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-300">Frame</span>
                              <div className="relative inline-flex items-center cursor-pointer">
                                <input 
                                  id="qrFrameToggle"
                                  type="checkbox" 
                                  checked={isFrameEnabled} 
                                  onChange={(e) => {
                                    setIsFrameEnabled(e.target.checked);
                                    showToast(e.target.checked ? "🖼️ QR Frame enabled" : "🚫 QR Frame disabled");
                                  }} 
                                  aria-label="Enable or disable QR code frame"
                                  className="sr-only peer" 
                                />
                                <div className="w-7 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                              </div>
                            </label>

                            {/* Padding Slider Control */}
                            <div className={`flex items-center gap-1 transition-opacity ${!isFrameEnabled || qrFrameStyle === "none" ? "opacity-50" : "opacity-100"}`}>
                              <label htmlFor="qrFramePaddingSlider" className="sr-only">QR Frame Padding (px)</label>
                              <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider" aria-hidden="true">Pad:</span>
                              <input 
                                id="qrFramePaddingSlider"
                                type="range" 
                                min="2" 
                                max="40" 
                                value={qrFramePadding} 
                                onChange={(e) => setQrFramePadding(Number(e.target.value))} 
                                className="w-12 sm:w-20 accent-blue-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg touch-manipulation"
                                title="Adjust padding size between QR code and decorative border"
                                aria-label="Adjust padding size between QR code and decorative border"
                              />
                              <span className="font-mono text-[10px] text-blue-400 font-bold w-4 sm:w-5 text-right">{qrFramePadding}px</span>
                            </div>

                            {/* Reset Settings Icon Button with 44px touch area */}
                            <button
                              type="button"
                              onClick={resetQRFrameSettings}
                              className="qr-control-reset min-h-[44px] min-w-[44px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-center text-[10px] font-bold gap-1 active:scale-95 touch-manipulation shrink-0"
                              title="Reset frame and padding settings to defaults"
                              aria-label="Reset QR frame and padding settings"
                            >
                              <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              <span className="hidden sm:inline">Reset</span>
                            </button>
                          </div>

                          {qrFrameStyle === "none" || !isFrameEnabled ? (
                            <div 
                              className="relative flex flex-col items-center justify-center w-full transition-all duration-200"
                              style={{ padding: `${qrFramePadding}px` }}
                            >
                              <div className="w-full">
                                <canvas 
                                  ref={qrCanvasRef} 
                                  id="qrcode-canvas" 
                                  aria-label="Generated QR Code" 
                                  className="mx-auto block max-w-full h-auto cursor-pointer" 
                                  onClick={() => {
                                    const fileInput = document.createElement("input");
                                    fileInput.type = "file";
                                    fileInput.accept = "image/*";
                                    fileInput.onchange = (e) => {
                                      const file = (e.target as HTMLInputElement).files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = () => {
                                          if (typeof reader.result === "string") {
                                            setQrLogoImage(reader.result);
                                            showToast("📂 Custom logo loaded successfully");
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    };
                                    fileInput.click();
                                  }}
                                ></canvas>
                              </div>
                              <div className="text-[9.5px] text-slate-400 mt-2 font-medium flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span>📥</span> Drag & drop any image here, or click to add custom center logo!
                              </div>
                            </div>
                          ) : (
                            <div 
                              className={`rounded-3xl transition-all duration-300 relative select-none flex flex-col items-center max-w-full cursor-pointer ${
                                qrFrameStyle === "gold-foil"
                                  ? "bg-gradient-to-tr from-amber-400 via-amber-200 to-yellow-500 border-2 border-amber-300 shadow-xl shadow-amber-500/20 ring-4 ring-amber-400/30"
                                  : qrFrameStyle === "circular-ring"
                                    ? "rounded-full border-4 border-dashed shadow-xl ring-8 ring-blue-500/10"
                                    : qrFrameStyle === "double-frame"
                                      ? "border-8 border-double shadow-xl ring-2 ring-slate-300 dark:ring-slate-700"
                                      : qrFrameStyle === "classic-scan" 
                                        ? "border-[6px] shadow-lg" 
                                        : qrFrameStyle === "modern-badge" 
                                          ? "border-[4px] border-double shadow-md"
                                          : qrFrameStyle === "tech-brackets"
                                            ? "border-2 border-dashed"
                                            : qrFrameStyle === "retro-dashed"
                                              ? "border-4 border-dashed"
                                              : ""
                              }`}
                              style={{ 
                                padding: `${qrFramePadding}px`,
                                borderColor: (qrFrameStyle === "gold-foil" || qrFrameStyle === "circular-ring") ? (qrFrameColor || foregroundColor) : (qrFrameColor || foregroundColor),
                                backgroundColor: qrFrameStyle === "gold-foil" ? undefined : backgroundColor 
                              }}
                              onClick={() => {
                                const fileInput = document.createElement("input");
                                fileInput.type = "file";
                                fileInput.accept = "image/*";
                                fileInput.onchange = (e) => {
                                  const file = (e.target as HTMLInputElement).files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      if (typeof reader.result === "string") {
                                        setQrLogoImage(reader.result);
                                        showToast("📂 Custom logo loaded successfully");
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                };
                                fileInput.click();
                              }}
                            >
                              {/* Top Banner Tag for Modern Badge */}
                              {qrFrameStyle === "modern-badge" && (
                                <div 
                                  className="text-[9px] font-extrabold uppercase tracking-widest px-3 py-1 mb-2 rounded-lg"
                                  style={{ backgroundColor: (qrFrameColor || foregroundColor) + "12", color: qrFrameColor || foregroundColor }}
                                >
                                  🔴 INSTANT CODE
                                </div>
                              )}
                              
                              {/* Tech Frame Crosshairs Brackets */}
                              {qrFrameStyle === "tech-brackets" && (
                                <>
                                  <div className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-4 border-l-4 rounded-tl-md" style={{ borderColor: qrFrameColor || foregroundColor }}></div>
                                  <div className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-4 border-r-4 rounded-tr-md" style={{ borderColor: qrFrameColor || foregroundColor }}></div>
                                  <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-4 border-l-4 rounded-bl-md" style={{ borderColor: qrFrameColor || foregroundColor }}></div>
                                  <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-4 border-r-4 rounded-br-md" style={{ borderColor: qrFrameColor || foregroundColor }}></div>
                                </>
                              )}

                              <div className="w-full">
                                <canvas ref={qrCanvasRef} id="qrcode-canvas" aria-label="Generated QR Code" className="mx-auto block rounded-xl max-w-full h-auto"></canvas>
                              </div>
                              
                              {/* Bottom CTA text */}
                              {["classic-scan", "modern-badge", "tech-brackets", "retro-dashed", "gold-foil", "circular-ring", "double-frame"].includes(qrFrameStyle) && (
                                <div 
                                  className={`w-full text-center mt-2.5 font-bold tracking-wider select-none ${
                                    qrFrameStyle === "gold-foil"
                                      ? "py-1 px-4 text-xs font-black uppercase rounded-lg bg-slate-950 text-amber-300 shadow-md tracking-widest mt-3"
                                      : qrFrameStyle === "circular-ring"
                                        ? "text-[10px] font-black uppercase tracking-widest mt-2 px-3 py-0.5 rounded-full border border-current"
                                        : qrFrameStyle === "double-frame"
                                          ? "text-xs font-extrabold uppercase tracking-widest py-1 border-t-2 border-b-2 mt-2"
                                          : qrFrameStyle === "classic-scan" 
                                            ? "text-white py-1.5 px-6 text-xs uppercase font-extrabold rounded-xl" 
                                            : qrFrameStyle === "modern-badge"
                                              ? "text-[10px] py-1 font-mono uppercase rounded-xl"
                                              : qrFrameStyle === "tech-brackets"
                                                ? "text-[9px] py-0.5 tracking-[0.2em] font-bold rounded-xl"
                                                : "py-1 border-t-2 border-dashed font-sans text-xs rounded-xl"
                                  }`}
                                  style={{ 
                                    backgroundColor: qrFrameStyle === "classic-scan" ? (qrFrameColor || foregroundColor) : qrFrameStyle === "gold-foil" ? "#090d16" : "transparent",
                                    color: qrFrameStyle === "classic-scan" ? backgroundColor : qrFrameStyle === "gold-foil" ? "#fef08a" : (qrFrameColor || foregroundColor),
                                    borderColor: qrFrameColor || foregroundColor
                                  }}
                                >
                                  {qrFrameStyle === "gold-foil" ? `✨ ${qrFrameText || "PREMIUM CODE"}` : qrFrameStyle === "circular-ring" ? `⭕ ${qrFrameText || "SCAN ME"}` : qrFrameStyle === "double-frame" ? `🔳 ${qrFrameText || "AUTHENTIC CODE"}` : (qrFrameText || "SCAN ME")}
                                </div>
                              )}
                              <div className="text-[9.5px] text-slate-400 mt-2.5 font-medium flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span>📥</span> Drag & drop any image here, or click to add custom center logo!
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 1D Barcode Canvas */}
                      <canvas
                        ref={barcodeCanvasRef}
                        id="barcode-canvas"
                        style={{ display: currentType !== "QR" && !isCameraActive ? "block" : "none", margin: "auto" }}
                        className="mx-auto block max-w-full h-auto cursor-pointer"
                        aria-label="Generated Barcode"
                      ></canvas>

                      {/* Camera feed overlay inside layout */}
                      {isCameraActive && (
                        <div className="w-full max-w-[320px] mx-auto overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700 bg-black relative flex flex-col items-center">
                          <video ref={videoRef} className="w-full h-[240px] object-cover" playsInline muted />
                          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full tracking-wider animate-pulse font-mono">
                            Live Camera View
                          </div>
                          <div className="flex gap-2 p-3 w-full bg-slate-900 border-t border-slate-850">
                            <button 
                              type="button" 
                              onClick={capturePhoto} 
                              className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wide cursor-pointer text-center"
                            >
                              Capture Barcode
                            </button>
                            <button 
                              type="button" 
                              onClick={() => stopCameraScanner()} 
                              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Live Contrast Check Bar */}
                    <div data-scannability-strip="true">
                      <ScannabilityCheckerCard
                        isDarkMode={isDarkMode}
                        foregroundColor={foregroundColor}
                        backgroundColor={backgroundColor}
                        currentType={currentType}
                        formatError={formatError}
                        onFixColors={() => {
                          setForegroundColor("#000000");
                          setBackgroundColor("#ffffff");
                          showToast("Restored high-contrast Black/White colors.");
                        }}
                      />
                    </div>

                    {/* One-Click Direct Download PNG (All Devices, No Ad Wrapper, No Modal) */}
                    <div className="mt-2.5 flex justify-center">
                      <button
                        type="button"
                        data-mobile-quick-download="true"
                        onClick={() => {
                          handleDownload("png");
                          saveToHistory(userInput, currentType);
                        }}
                        className="w-full sm:max-w-md min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                        aria-label="Download PNG barcode"
                      >
                        <span>⬇</span> Download PNG
                      </button>
                    </div>

                    {lastDownloadedFormat && (
                      <div className="lg:hidden mt-3">
                        {renderPostDownloadNextSteps()}
                      </div>
                    )}
                  </div>

                    <div className="space-y-4 sm:space-y-5">
                        {/* Step 1: Enter Your Barcode Data */}
                        <div className="space-y-2.5 animate-fade-in">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                              htmlFor="userInput"
                              className={`block text-[11px] font-bold uppercase tracking-widest ${
                                isDarkMode ? "text-slate-300" : "text-slate-700"
                              }`}
                            >
                              Step 1: Enter Your Barcode Data
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setIsAutoDetectEnabled((prev) => {
                                  const next = !prev;
                                  showToast(next ? "⚡ Auto-Detect Symbology: ON" : "🔒 Auto-Detect Symbology: OFF");
                                  return next;
                                });
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-all ${
                                isAutoDetectEnabled
                                  ? "bg-blue-600/15 border-blue-500/40 text-blue-400"
                                  : isDarkMode
                                    ? "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200"
                                    : "bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900"
                              }`}
                              aria-label="Toggle automatic barcode format detection"
                              aria-pressed={isAutoDetectEnabled}
                            >
                              {isAutoDetectEnabled ? "⚡ Auto-Detect ON" : "Auto-Detect OFF"}
                            </button>
                          </div>

                          {/* 1-Tap Indian Retail & D2C Quick Presets */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentType("EAN13");
                                setIsAutoDetectEnabled(false);
                                setUserInput("890105885123");
                                setCustomLabelTag("MRP ₹99 (Incl. of all taxes)");
                                showToast("🏷️ Loaded Kirana MRP (EAN-13) preset");
                              }}
                              className={`min-h-[44px] px-2.5 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                                isDarkMode
                                  ? "bg-slate-900 border-slate-700 text-emerald-300 hover:bg-slate-800"
                                  : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                              }`}
                            >
                              🏷️ Kirana MRP (EAN-13)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentType("QR");
                                setIsAutoDetectEnabled(false);
                                setUserInput("upi://pay?pa=store@okaxis&pn=Kirana%20Mart&cu=INR");
                                showToast("💳 Loaded Store UPI Pay QR preset");
                              }}
                              className={`min-h-[44px] px-2.5 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                                isDarkMode
                                  ? "bg-slate-900 border-slate-700 text-blue-300 hover:bg-slate-800"
                                  : "bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100"
                              }`}
                            >
                              💳 Store UPI Pay QR
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentType("CODE128");
                                setIsAutoDetectEnabled(false);
                                setUserInput("D2C-KURTA-BLK-L");
                                setCustomLabelTag("SIZE L • BLACK");
                                showToast("📦 Loaded D2C / Meesho SKU preset");
                              }}
                              className={`min-h-[44px] px-2.5 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                                isDarkMode
                                  ? "bg-slate-900 border-slate-700 text-indigo-300 hover:bg-slate-800"
                                  : "bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100"
                              }`}
                            >
                              📦 D2C / Meesho SKU
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentType("GS1_128");
                                setIsAutoDetectEnabled(false);
                                setUserInput("(01)08901234567893(10)B2612(17)271231");
                                showToast("💊 Loaded Pharma Batch + EXP preset");
                              }}
                              className={`min-h-[44px] px-2.5 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                                isDarkMode
                                  ? "bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800"
                                  : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                              }`}
                            >
                              💊 Pharma Batch + EXP
                            </button>
                          </div>

                          <SmartPayloadTemplates
                            isDarkMode={isDarkMode}
                            onApplyPayload={(payload, targetType) => {
                              if (targetType) {
                                setCurrentType(targetType);
                                setIsAutoDetectEnabled(false);
                              }
                              setUserInput(payload);
                            }}
                          />

                          <div className="relative flex items-center">
                            <input
                              type="text"
                              id="userInput"
                              value={userInput}
                              onChange={(e) => {
                                const val = e.target.value;
                                setUserInput(val);
                                if (isAutoDetectEnabled && val.trim().length > 0) {
                                  const detected = detectBarcodeType(val);
                                  if (detected && detected !== currentType) {
                                    setCurrentType(detected);
                                  }
                                }
                                const { isValidForFormat } = sanitizeBarcodeInput(val, currentType);
                                setFormatError(!isValidForFormat && val.trim().length > 0);
                              }}
                              placeholder="Enter product SKU, UPC, EAN, URL, or text..."
                              aria-label="Enter your barcode or QR code data"
                              className={`w-full pr-10 pl-3.5 py-3 rounded-xl border text-sm font-semibold outline-none transition-all ${
                                formatError
                                  ? "border-rose-500 ring-2 ring-rose-500/20"
                                  : isDarkMode
                                    ? "bg-slate-950/70 border-slate-700 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                    : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                              }`}
                            />
                            {userInput.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setUserInput("")}
                                aria-label="Clear barcode input"
                                title="Clear input"
                                className="absolute right-2 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                              >
                                ✕
                              </button>
                            )}
                          </div>

                          {didAutoFormat && (
                            <p className="text-[11px] font-semibold text-blue-400">
                              ✓ Auto-formatted input to satisfy {getSelectedTypeName().split(" (")[0]} standards.
                            </p>
                          )}
                          {formatError && (
                            <p className="text-[11px] font-semibold text-rose-500" role="alert">
                              ⚠️ Input characters or length do not match {getSelectedTypeName().split(" (")[0]} rules.
                            </p>
                          )}

                          <RecentBarcodesStrip
                            isDarkMode={isDarkMode}
                            items={recentItems}
                            activeData={userInput}
                            activeType={currentType}
                            onRestore={(entry) => {
                              setCurrentType(entry.type);
                              setUserInput(entry.data);
                              setIsAutoDetectEnabled(false);
                              showToast(`🔄 Restored: ${entry.data}`);
                            }}
                            onClearAll={() => {
                              const pinnedOnly = recentItems.filter((i) => i.pinned);
                              if (pinnedOnly.length > 0 && pinnedOnly.length < recentItems.length) {
                                setRecentItems(pinnedOnly);
                                try {
                                  localStorage.setItem("barcoderProRecentList", JSON.stringify(pinnedOnly));
                                } catch {}
                                showToast("🧹 Unpinned history cleared (⭐ Pinned items preserved)!");
                              } else {
                                setRecentItems([]);
                                try {
                                  localStorage.removeItem("barcoderProRecentList");
                                } catch {}
                                showToast("🧹 Recent barcodes cleared!");
                              }
                            }}
                          />
                        </div>

                        {/* Step 2: Choose Symbology Type + Custom Label Tag */}
                        <div className="space-y-3 pt-3 border-t border-dashed border-slate-200/60 dark:border-slate-800/60 animate-fade-in">
                          <div>
                            <label
                              htmlFor="typeSelectorTrigger"
                              className={`block text-[11px] font-bold mb-1.5 uppercase tracking-widest ${
                                isDarkMode ? "text-slate-300" : "text-slate-700"
                              }`}
                            >
                              Step 2: Choose Symbology Type
                            </label>
                            <button
                              type="button"
                              id="typeSelectorTrigger"
                              onClick={() => {
                                setTypeSearchQuery("");
                                setIsTypeModalOpen(true);
                              }}
                              aria-label="Choose barcode symbology type"
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                isDarkMode
                                  ? "bg-slate-950/70 border-slate-700 hover:border-blue-500 text-white"
                                  : "bg-slate-50 border-slate-300 hover:border-blue-500 text-slate-900"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-black uppercase shrink-0">
                                  {["QR", "PDF417", "DATAMATRIX", "AZTEC"].includes(currentType) ? "2D" : "1D"}
                                </span>
                                <span className="text-xs sm:text-sm font-bold truncate">
                                  {getSelectedTypeName()}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 shrink-0 font-bold">Change ▾</span>
                            </button>
                          </div>

                          <div>
                            <label
                              htmlFor="customLabelTagInput"
                              className={`block text-[10px] font-bold mb-1 uppercase tracking-wider ${
                                isDarkMode ? "text-slate-400" : "text-slate-600"
                              }`}
                            >
                              Custom Label Tag (Optional — Printed on Label)
                            </label>
                            <div className="relative flex items-center">
                              <input
                                type="text"
                                id="customLabelTagInput"
                                maxLength={64}
                                value={customLabelTag}
                                onChange={(e) => setCustomLabelTag(e.target.value.slice(0, 64))}
                                placeholder="e.g. MRP ₹199 • BATCH B24 • FRAGILE"
                                aria-label="Custom label tag text"
                                className={`w-full pr-9 pl-3 py-2 rounded-xl border text-xs font-semibold outline-none transition-all ${
                                  isDarkMode
                                    ? "bg-slate-950/60 border-slate-700 text-white placeholder-slate-500 focus:border-blue-500"
                                    : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500"
                                }`}
                              />
                              {customLabelTag.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setCustomLabelTag("")}
                                  aria-label="Clear custom label tag"
                                  className="absolute right-2 min-w-[28px] min-h-[28px] rounded-md flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                  {/* Pro Studio Multi-Tool Tabs */}
                  <React.Suspense fallback={<div className="py-2 text-center text-xs text-slate-400">Loading controls...</div>}>
                    <ProStudioTabs
                            isDarkMode={isDarkMode}
                            retailSticker={retailSticker}
                            onChangeRetailSticker={setRetailSticker}
                            barcodeCanvas={currentType === "QR" ? qrCanvasRef.current : barcodeCanvasRef.current}
                            getBarcodeSvgMarkup={async () => {
                              const activeCanvas =
                                currentType === "QR" ? qrCanvasRef.current : barcodeCanvasRef.current;
                              if (!activeCanvas) return "";
                              return buildTrueVectorSVG(activeCanvas, true);
                            }}
                            currentType={currentType}
                            codeValue={userInput}
                            displayValue={displayValue}
                            foregroundColor={foregroundColor}
                            backgroundColor={backgroundColor}
                            customLabelTag={customLabelTag}
                            onOpenA4Preview={() => setIsPrintPreviewOpen(true)}
                            onApplyQrPayload={(payload) => {
                              setCurrentType("QR");
                              const { sanitized } = sanitizeBarcodeInput(payload, "QR");
                              setUserInput(sanitized);
                            }}
                            onSyncTrackingCode={(awb) => {
                              setCurrentType("CODE128");
                              const { sanitized } = sanitizeBarcodeInput(awb, "CODE128");
                              setUserInput(sanitized);
                            }}
                            onApplyDecodedCode={(decodedText, fmt) => {
                              const targetFmt = fmt || "CODE128";
                              setCurrentType(targetFmt);
                              const { sanitized } = sanitizeBarcodeInput(decodedText, targetFmt);
                              setUserInput(sanitized);
                              showToast(`Loaded decoded ${targetFmt}: ${sanitized.slice(0, 28)}`);
                            }}
                            showToast={showToast}
                    />
                  </React.Suspense>

                  {currentType === "QR" && (
                            <div className="animate-fade-in">
                                <label htmlFor="errorCorrection" className={`block text-[11px] font-bold mb-2 uppercase tracking-widest ${
                                  isDarkMode ? "text-slate-300" : "text-slate-655"
                                }`}>Step 3: QR Error Correction Level</label>
                                <div id="errorCorrection" role="group" aria-label="Step 3: QR Error Correction Level" className="grid grid-cols-4 gap-2">
                                    {[
                                      { level: "L" as const, name: "Low", desc: "7% Recovery" },
                                      { level: "M" as const, name: "Medium", desc: "15% Recovery" },
                                      { level: "Q" as const, name: "Quartile", desc: "25% Recovery" },
                                      { level: "H" as const, name: "High", desc: "30% Recovery" }
                                    ].map((opt) => (
                                      <button
                                        key={opt.level}
                                        type="button"
                                        onClick={() => setQrErrorCorrectionLevel(opt.level)}
                                        className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer select-none flex flex-col items-center justify-center ${
                                          qrErrorCorrectionLevel === opt.level
                                            ? "bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.02]"
                                            : isDarkMode
                                              ? "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-500"
                                              : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400"
                                        }`}
                                        aria-label={`Error Correction Level ${opt.level} - ${opt.desc}`}
                                      >
                                        <span className="text-[13px] font-bold">{opt.level}</span>
                                        <span className="text-[8px] font-medium tracking-normal opacity-75 mt-0.5">{opt.name}</span>
                                        <span className="text-[7px] opacity-60 tracking-tight font-normal">{opt.desc}</span>
                                      </button>
                                    ))}
                                </div>
                                <p className={`text-[10px] mt-2 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                                  💡 <strong>High (H)</strong> and <strong>Quartile (Q)</strong> can withstand significant dirt or damage while remaining fully scannable, ideal for complex data or physical printing. <strong>Low (L)</strong> yields simpler, less dense QR codes suitable for simple web addresses.
                                </p>

                                {/* Dynamic Scannability Indicators */}
                                {(() => {
                                  const { score, label, color, advice } = getScannabilityScore();
                                  return (
                                    <div className="mt-5 space-y-3 animate-fade-in">
                                      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${color} shadow-sm transition-all duration-300`}>
                                        <div className="space-y-1">
                                          <div className="text-[10px] font-bold uppercase tracking-wider opacity-90">Live Scan Guarantee Status</div>
                                          <div className="text-sm font-bold flex items-center gap-1.5 leading-none">
                                            {label}
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="text-right">
                                            <div className="text-[9px] opacity-75 font-medium leading-none">Scannability Index</div>
                                            <div className="text-xl font-extrabold tracking-tight mt-0.5">{score}%</div>
                                          </div>
                                          <div className="w-12 h-12 rounded-full border-2 border-current flex items-center justify-center relative overflow-hidden bg-white/5">
                                            <svg className="w-full h-full transform -rotate-95 absolute inset-0" viewBox="0 0 36 36">
                                              <circle cx="18" cy="18" r="14.3" fill="none" strokeWidth="2.5" className="opacity-10 stroke-current" />
                                              <circle cx="18" cy="18" r="14.3" fill="none" strokeWidth="2.5" className="stroke-current" tabIndex={-1} strokeDasharray={`${score} 100`} />
                                            </svg>
                                            <span className="text-[11px] font-extrabold tracking-tighter">{score}</span>
                                          </div>
                                        </div>
                                      </div>
                                      {advice.length > 0 && (
                                        <div className="flex flex-col gap-1.5 p-3 rounded-lg border bg-slate-900/5 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800">
                                          {advice.map((item, idx) => (
                                            <div key={idx} className="text-[9.5px] leading-relaxed select-text font-medium text-slate-600 dark:text-slate-300">{item}</div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Custom Centering Logo & Camera Branding */}
                                <div className="mt-5 space-y-3.5 animate-fade-in border-t border-dashed border-slate-200 dark:border-slate-800 pt-4">
                                  <label htmlFor="qrLogoDropzone" className={`block text-[11px] font-extrabold uppercase tracking-widest ${
                                    isDarkMode ? "text-slate-300" : "text-slate-655"
                                  }`}>🌟 QR Branding Centered Logo</label>

                                  <div className="grid grid-cols-1 gap-3.5">
                                    <div className="space-y-2">
                                      {/* Beautiful visible drag & drop container inside the options panel */}
                                      <div 
                                        id="qrLogoDropzone"
                                        role="button"
                                        tabIndex={0}
                                        aria-label="Upload centered branding logo for QR code"
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            (e.currentTarget as HTMLDivElement).click();
                                          }
                                        }}
                                        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-300 relative ${
                                          isDraggingOverLogoSection
                                            ? "border-blue-500 bg-blue-500/10 scale-[1.01]" 
                                            : "border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-slate-900/40"
                                        }`}
                                        onDragOver={(e) => {
                                          e.preventDefault();
                                          setIsDraggingOverLogoSection(true);
                                        }}
                                        onDragLeave={() => setIsDraggingOverLogoSection(false)}
                                        onDrop={(e) => {
                                          e.preventDefault();
                                          setIsDraggingOverLogoSection(false);
                                          const file = e.dataTransfer.files?.[0];
                                          if (file && file.type.startsWith("image/")) {
                                            const reader = new FileReader();
                                            reader.onload = () => {
                                              if (typeof reader.result === "string") {
                                                setQrLogoImage(reader.result);
                                                showToast("📥 Logo uploaded via Drag & Drop!");
                                              }
                                            };
                                            reader.readAsDataURL(file);
                                          } else {
                                            showToast("❌ Only image files are allowed");
                                          }
                                        }}
                                        onClick={() => {
                                          const fileInput = document.createElement("input");
                                          fileInput.type = "file";
                                          fileInput.accept = "image/*";
                                          fileInput.onchange = (e) => {
                                            const file = (e.target as HTMLInputElement).files?.[0];
                                            if (file) {
                                              const reader = new FileReader();
                                              reader.onload = () => {
                                                if (typeof reader.result === "string") {
                                                  setQrLogoImage(reader.result);
                                                  showToast("📂 Custom logo loaded successfully");
                                                }
                                              };
                                              reader.readAsDataURL(file);
                                            }
                                          };
                                          fileInput.click();
                                        }}
                                      >
                                        <div className="flex flex-col items-center justify-center space-y-1.5 pointer-events-none select-none">
                                          <span className="text-xl animate-pulse">📂</span>
                                          <p className={`text-[11px] font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                                            Drag & Drop logo here
                                          </p>
                                          <p className="text-[9px] text-slate-400 font-medium">
                                            or click to browse files
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex gap-2">
                                        <button 
                                          type="button"
                                          onClick={startCamera}
                                          className="w-full py-2 px-3 text-xs font-bold uppercase rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-sm flex items-center justify-center gap-1.5 cursor-pointer leading-tight"
                                        >
                                          📷 Camera Capture
                                        </button>
                                      </div>
                                      {qrLogoImage && (
                                        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-fade-in">
                                          <img src={qrLogoImage} alt="QR Logo Preview" width={36} height={36} decoding="async" className="w-9 h-9 object-cover rounded-lg border border-slate-300 dark:border-slate-705" referrerPolicy="no-referrer" />
                                          <div className="flex-1 min-w-0">
                                            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 leading-none">Centered Branding Logo</div>
                                            <div className="text-[8px] font-mono text-slate-400 mt-1 truncate">Image Source Active</div>
                                          </div>
                                          <button 
                                            type="button" 
                                            onClick={() => {
                                              setQrLogoImage(null);
                                              showToast("🗑️ Logo image cleared");
                                            }}
                                            className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer transition-colors"
                                            title="Clear Logo"
                                            aria-label="Clear QR center logo"
                                          >
                                            <span className="text-xs font-bold">✕</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    {/* Logo Dimension Resize Slider */}
                                    <div className={`p-3 rounded-xl border flex flex-col justify-center space-y-1.5 ${isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-white border-slate-200"}`}>
                                      <div className="flex justify-between items-center">
                                        <label htmlFor="qrLogoSizeSlider" className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Logo Dimensions</label>
                                        <span className="text-[10px] font-mono font-bold text-blue-500">{qrLogoSize}%</span>
                                      </div>
                                      <input 
                                        id="qrLogoSizeSlider"
                                        type="range" 
                                        min="10" 
                                        max="30" 
                                        value={qrLogoSize} 
                                        onChange={(e) => setQrLogoSize(parseInt(e.target.value, 10))}
                                        aria-label="QR center logo size percentage"
                                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg dark:bg-slate-700"
                                      />
                                      <div className="text-[8px] opacity-60 text-slate-400 leading-tight">Pro Tip: 15% - 20% provides optimal balance between visibility and scanning accessibility.</div>
                                    </div>
                                  </div>
                                </div>

                                {/* Ornamental Borders CTA Framer panel */}
                                <div className="mt-5 space-y-3 animate-fade-in border-t border-dashed border-slate-200 dark:border-slate-800 pt-4">
                                  <span className={`block text-[11px] font-extrabold uppercase tracking-widest ${
                                    isDarkMode ? "text-slate-300" : "text-slate-655"
                                  }`}>🖼️ Ornamental Frame Style</span>

                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2" role="group" aria-label="Select QR ornamental frame style">
                                    {[
                                      { value: "none" as const, label: "No Frame" },
                                      { value: "classic-scan" as const, label: "Classic CTA" },
                                      { value: "modern-badge" as const, label: "Tech Badge" },
                                      { value: "gold-foil" as const, label: "✨ Gold Foil" },
                                      { value: "circular-ring" as const, label: "⭕ Circular Ring" },
                                      { value: "double-frame" as const, label: "🔳 Double Frame" },
                                      { value: "tech-brackets" as const, label: "Sci-Fi Bracket" },
                                      { value: "retro-dashed" as const, label: "Retro Dash" }
                                    ].map((styleOpt) => (
                                      <button
                                        key={styleOpt.value}
                                        type="button"
                                        onClick={() => setQrFrameStyle(styleOpt.value)}
                                        aria-label={`Select QR frame style: ${styleOpt.label}`}
                                        aria-pressed={qrFrameStyle === styleOpt.value}
                                        className={`py-2 px-1 text-center rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                                          qrFrameStyle === styleOpt.value
                                            ? "bg-slate-900 border-slate-900 text-white dark:bg-blue-600 dark:border-blue-600 dark:text-white"
                                            : isDarkMode
                                              ? "bg-slate-900/30 border-slate-800 text-slate-400 hover:text-slate-200"
                                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                      >
                                        {styleOpt.label}
                                      </button>
                                    ))}
                                  </div>

                                  {qrFrameStyle !== "none" && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in mt-2 border border-slate-100 dark:border-slate-800/80 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
                                      <div className="space-y-1.5">
                                        <label htmlFor="qrFrameCtaInput" className={`block text-[10px] font-bold uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Call To Action Text</label>
                                        <input 
                                          id="qrFrameCtaInput"
                                          type="text" 
                                          value={qrFrameText} 
                                          onChange={(e) => setQrFrameText(e.target.value.substring(0, 32))}
                                          maxLength={32}
                                          aria-label="QR Frame Call To Action Text"
                                          className={`w-full text-xs font-semibold px-3 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent ${
                                            isDarkMode ? "bg-slate-950/60 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                                          }`}
                                          placeholder="SCAN ME"
                                        />
                                      </div>
                                      <div className="space-y-1.5">
                                        <div className="flex justify-between items-center">
                                          <label htmlFor="qrFrameColorPicker" className={`text-[10px] font-bold uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Frame Color (Optional)</label>
                                          {qrFrameColor && (
                                            <button 
                                              type="button" 
                                              onClick={() => setQrFrameColor("")}
                                              aria-label="Reset QR frame color to default"
                                              className="text-[9px] font-bold text-rose-500 cursor-pointer"
                                            >
                                              Reset
                                            </button>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <input 
                                            id="qrFrameColorPicker"
                                            type="color" 
                                            value={qrFrameColor || foregroundColor} 
                                            onChange={(e) => setQrFrameColor(e.target.value)}
                                            aria-label="Choose QR Frame Color"
                                            className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0 overflow-hidden"
                                          />
                                          <span className="text-[10px] font-mono opacity-70">{(qrFrameColor || foregroundColor).toUpperCase()}</span>
                                          <span className="text-[9px] text-slate-400 italic">Matching default</span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                            </div>
                        )}

                        {currentType === "GS1_128" && (
                          <React.Suspense fallback={null}>
                            <Gs1SupplyChainBuilder
                              isDarkMode={isDarkMode}
                              onApplyGs1Payload={(payload) => {
                                const { sanitized } = sanitizeBarcodeInput(payload, "GS1_128");
                                setCurrentType("GS1_128");
                                setUserInput(sanitized);
                                showToast("✅ Applied GS1-128 Supply Chain payload!");
                              }}
                              showToast={showToast}
                            />
                          </React.Suspense>
                        )}

                        <div className="space-y-4 pt-4 border-t border-dashed border-slate-200/60 dark:border-slate-800/60 animate-fade-in">
                            <span className={`block text-[11px] font-bold uppercase tracking-widest ${
                              isDarkMode ? "text-slate-300" : "text-slate-655"
                            }`}>🎨 Step 3: Barcode Colors & Styling</span>
                            
                            <div className={`p-4 rounded-xl border space-y-4 transition-all duration-300 ${
                              isDarkMode 
                                ? "bg-slate-900/40 border-slate-700/60" 
                                : "bg-slate-50 border-slate-200"
                            }`}>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Foreground Color (Bar color) */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <label htmlFor="barColorPicker" className={`text-[10px] font-bold uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Bar & Text Color</label>
                                            <span className="text-[10px] font-mono font-bold opacity-80">{foregroundColor.toUpperCase()}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="relative">
                                                <input 
                                                    type="color" 
                                                    value={foregroundColor} 
                                                    onChange={(e) => setForegroundColor(e.target.value)}
                                                    className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0 overflow-hidden shadow-sm"
                                                    title="Custom Bar Color"
                                                    aria-label="Choose custom bar and text color"
                                                    id="barColorPicker"
                                                />
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {["#000000", "#4f46e5", "#059669", "#dc2626", "#2563eb"].map((c) => (
                                                    <button
                                                        key={c}
                                                        type="button"
                                                        onClick={() => setForegroundColor(c)}
                                                        className={`w-6 h-6 rounded-md border transition-all ${
                                                            foregroundColor === c 
                                                                ? "ring-2 ring-blue-500 scale-110" 
                                                                : "hover:scale-105 border-slate-300 dark:border-slate-700"
                                                        }`}
                                                        style={{ backgroundColor: c }}
                                                        title={`Set bar color to ${c}`}
                                                        aria-label={`Set bar color to ${c}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Background Color */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <label htmlFor="bgColorPicker" className={`text-[10px] font-bold uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Background Color</label>
                                            <span className="text-[10px] font-mono font-bold opacity-80">{backgroundColor.toUpperCase()}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="relative">
                                                <input 
                                                    type="color" 
                                                    value={backgroundColor} 
                                                    onChange={(e) => setBackgroundColor(e.target.value)}
                                                    className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0 overflow-hidden shadow-sm"
                                                    title="Custom Background Color"
                                                    aria-label="Choose custom background color"
                                                    id="bgColorPicker"
                                                />
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {["#ffffff", "#f8fafc", "#fefcbf", "#ecfdf5", "#eff6ff"].map((c) => (
                                                    <button
                                                        key={c}
                                                        type="button"
                                                        onClick={() => setBackgroundColor(c)}
                                                        className={`w-6 h-6 rounded-md border transition-all ${
                                                            backgroundColor === c 
                                                                ? "ring-2 ring-blue-500 scale-110" 
                                                                : "hover:scale-105 border-slate-300 dark:border-slate-700"
                                                        }`}
                                                        style={{ backgroundColor: c }}
                                                        title={`Set background color to ${c}`}
                                                        aria-label={`Set background color to ${c}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Text toggle for codes */}
                                <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <label htmlFor="textToggleBtn" className={`block text-xs font-bold leading-normal ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                                            Display Human Readable Text
                                        </label>
                                        <span className={`block text-[10px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                                            Include raw alphabetic/numeric character lines below code
                                        </span>
                                    </div>
                                    <button 
                                        type="button" 
                                        id="textToggleBtn"
                                        onClick={() => setDisplayValue(!displayValue)}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                                            displayValue ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
                                        }`}
                                        role="switch"
                                        aria-checked={displayValue}
                                        aria-label="Toggle human readable text below barcode"
                                    >
                                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                            displayValue ? "translate-x-5" : "translate-x-0"
                                        }`} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="animate-fade-in space-y-2">
                            <div className="flex justify-between items-center">
                                <span className={`block text-[11px] font-bold uppercase tracking-widest ${
                                  isDarkMode ? "text-slate-300" : "text-slate-655"
                                }`}>
                                  Step 4: Dimensions & Output Resolution
                                </span>
                                <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-lg">
                                  <button
                                    type="button"
                                    onClick={() => setIsCustomDimensionsActive(false)}
                                    aria-pressed={!isCustomDimensionsActive}
                                    aria-label="Use automatic barcode scale"
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                                      !isCustomDimensionsActive
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"
                                    }`}
                                  >
                                    Auto Scale
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsCustomDimensionsActive(true)}
                                    aria-pressed={isCustomDimensionsActive}
                                    aria-label="Use custom pixel dimensions"
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                                      isCustomDimensionsActive
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"
                                    }`}
                                  >
                                    Custom Px
                                  </button>
                                </div>
                            </div>

                            <div className={`p-4 rounded-xl border flex flex-col gap-3 transition-all duration-300 ${
                              isDarkMode 
                                ? "bg-slate-900/40 border-slate-700/60" 
                                : "bg-slate-50 border-slate-200"
                            }`}>
                                {!isCustomDimensionsActive ? (
                                  <>
                                    <label htmlFor="scaleSlider" className="sr-only">Barcode Output Scale Factor</label>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-bold text-slate-400 select-none">1x</span>
                                        <input 
                                          type="range" 
                                          id="scaleSlider" 
                                          min="1" 
                                          max="5" 
                                          step="0.5" 
                                          value={scaleFactor} 
                                          onChange={(e) => setScaleFactor(parseFloat(e.target.value))}
                                          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:ring-offset-1"
                                          aria-label="Adjust Output Scale Factor"
                                        />
                                        <span className="text-xs font-bold text-slate-400 select-none">5x</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                                        <span className="font-semibold text-slate-505">📱 Scale Factor: {scaleFactor.toFixed(1)}x</span>
                                        <span>
                                          💾 Render: <strong className={isDarkMode ? "text-slate-200 font-bold" : "text-slate-800 font-bold"}>
                                            {currentType === "QR" 
                                              ? `${Math.round(100 * scaleFactor)} × ${Math.round(100 * scaleFactor)} px` 
                                              : `${Math.round(230 * scaleFactor)} × ${Math.round(75 * scaleFactor + 40)} px`
                                            }
                                          </strong>
                                        </span>
                                    </div>
                                  </>
                                ) : (
                                  /* Custom Manual Width & Height in Pixels */
                                  <div className="space-y-3 animate-fade">
                                    <div className="grid grid-cols-2 gap-3">
                                      <div>
                                        <label htmlFor="custom-barcode-width" className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                                          isDarkMode ? "text-slate-350" : "text-slate-650"
                                        }`}>
                                          Width (px)
                                        </label>
                                        <div className="relative">
                                          <input
                                            id="custom-barcode-width"
                                            type="number"
                                            min="60"
                                            max="2400"
                                            step="10"
                                            value={customWidthPx}
                                            onChange={(e) => setCustomWidthPx(Math.max(50, Math.min(3000, parseInt(e.target.value, 10) || 100)))}
                                            aria-label="Custom barcode width in pixels"
                                            className={`w-full px-3 py-2 rounded-lg border text-xs font-bold font-mono outline-none transition-all ${
                                              isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-white border-slate-300 text-slate-900 focus:border-blue-500"
                                            }`}
                                            placeholder="300"
                                          />
                                          <span className="absolute right-2.5 top-2 text-[10px] font-bold text-slate-400 pointer-events-none">px</span>
                                        </div>
                                      </div>

                                      <div>
                                        <label htmlFor="custom-barcode-height" className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                                          isDarkMode ? "text-slate-350" : "text-slate-650"
                                        }`}>
                                          Height (px)
                                        </label>
                                        <div className="relative">
                                          <input
                                            id="custom-barcode-height"
                                            type="number"
                                            min="30"
                                            max="2000"
                                            step="5"
                                            value={customHeightPx}
                                            onChange={(e) => setCustomHeightPx(Math.max(25, Math.min(2400, parseInt(e.target.value, 10) || 50)))}
                                            aria-label="Custom barcode height in pixels"
                                            className={`w-full px-3 py-2 rounded-lg border text-xs font-bold font-mono outline-none transition-all ${
                                              isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-white border-slate-300 text-slate-900 focus:border-blue-500"
                                            }`}
                                            placeholder="100"
                                          />
                                          <span className="absolute right-2.5 top-2 text-[10px] font-bold text-slate-400 pointer-events-none">px</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Quick Dimension Presets */}
                                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                      <span className="text-[9px] font-bold text-slate-400 uppercase">Presets:</span>
                                      <button
                                        type="button"
                                        onClick={() => { setCustomWidthPx(300); setCustomHeightPx(100); }}
                                        aria-label="Set custom dimensions to 300 by 100 pixels"
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                                          customWidthPx === 300 && customHeightPx === 100
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                                        }`}
                                      >
                                        300×100
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setCustomWidthPx(400); setCustomHeightPx(150); }}
                                        aria-label="Set custom dimensions to 400 by 150 pixels"
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                                          customWidthPx === 400 && customHeightPx === 150
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                                        }`}
                                      >
                                        400×150
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setCustomWidthPx(250); setCustomHeightPx(250); }}
                                        aria-label="Set custom dimensions to 250 by 250 pixels"
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                                          customWidthPx === 250 && customHeightPx === 250
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                                        }`}
                                      >
                                        250×250
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setCustomWidthPx(600); setCustomHeightPx(200); }}
                                        aria-label="Set custom dimensions to 600 by 200 pixels"
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                                          customWidthPx === 600 && customHeightPx === 200
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                                        }`}
                                      >
                                        600×200
                                      </button>
                                    </div>

                                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-200/40 dark:border-slate-800/40">
                                      <span className="font-semibold text-emerald-500">✓ Custom pixel lock active</span>
                                      <span>
                                        Dimensions: <strong className={isDarkMode ? "text-slate-200 font-bold" : "text-slate-800 font-bold"}>
                                          {customWidthPx} × {customHeightPx} px
                                        </strong>
                                      </span>
                                    </div>
                                  </div>
                                )}
                            </div>
                        </div>

                        <React.Suspense fallback={null}>
                          <ThermalSequenceControls
                            isDarkMode={isDarkMode}
                            currentType={currentType}
                            userInput={userInput}
                            customLabelTag={customLabelTag}
                            scaleFactor={scaleFactor}
                            backgroundColor={backgroundColor}
                            onScaleChange={(nextScale) => {
                              setIsCustomDimensionsActive(false);
                              setScaleFactor(nextScale);
                            }}
                            onSendSequenceToBulk={(lines) => {
                              setBulkInputMode("manual");
                              setBulkInputText(lines.join("\n"));
                              navigate("/bulk-barcode-generator");
                              showToast(`📥 Loaded ${lines.length} sequential barcode(s) into Bulk Batch Creator!`);
                            }}
                            showToast={showToast}
                          />
                        </React.Suspense>

                        <div className="space-y-2.5 pt-4 border-t border-dashed border-slate-200/60 dark:border-slate-800/60 animate-fade-in">
                            <label className={`block text-[11px] font-bold uppercase tracking-widest ${
                              isDarkMode ? "text-slate-300" : "text-slate-655"
                            }`}>💾 Step 5: Select Export Format</label>
                            
                            <div className="flex gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                {["png", "svg", "pdf"].map((fmt) => (
                                    <button
                                        key={fmt}
                                        type="button"
                                        onClick={() => setDownloadFormat(fmt as any)}
                                        className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                                            downloadFormat === fmt 
                                                ? "bg-blue-600 text-white shadow-sm" 
                                                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                                        }`}
                                    >
                                        {fmt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-4">
                            <button 
                              onClick={() => {
                                generateCode();
                                saveToHistory(userInput, currentType);
                              }} 
                              id="updateBtn" 
                              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1 text-[13px] sm:text-xs md:text-sm cursor-pointer" 
                              aria-label="Generate barcode"
                            >
                              <span>⟳</span> Generate
                            </button>
                            <button 
                              onClick={() => {
                                if (formatError) {
                                  showToast("⚠️ Please fix validation errors before downloading.");
                                  return;
                                }
                                handleDownload();
                                saveToHistory(userInput, currentType);
                              }} 
                              id="downloadBtn" 
                              disabled={formatError}
                              className={`text-white font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1 text-[13px] sm:text-xs md:text-sm ${
                                formatError ? "bg-slate-600 opacity-60 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg active:scale-95 cursor-pointer"
                              }`}
                              aria-label={`Download ${downloadFormat.toUpperCase()}`}
                            >
                              <span>⬇</span> Download {downloadFormat.toUpperCase()}
                            </button>
                            <button 
                              onClick={() => {
                                handleCopy();
                                saveToHistory(userInput, currentType);
                              }} 
                              id="copyBtn" 
                              className="copy-btn bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1 text-[13px] sm:text-xs md:text-sm cursor-pointer" 
                              aria-label={`Copy ${downloadFormat === "svg" ? "SVG" : "PNG"} barcode`}
                            >
                              <span>📋</span> Copy {downloadFormat === "svg" ? "SVG" : "PNG"}
                            </button>
                            <button 
                              onClick={() => {
                                handlePrint();
                                saveToHistory(userInput, currentType);
                              }} 
                              id="printBtn" 
                              className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1 text-[13px] sm:text-xs md:text-sm cursor-pointer" 
                              aria-label="Print barcode"
                            >
                              <span>🖨️</span> Print
                            </button>
                        </div>

                        <div className="mt-4 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <button
                              onClick={() => setIsPrintPreviewOpen(true)}
                              className={`py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all outline-none shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer text-white bg-gradient-to-r ${
                                isDarkMode 
                                  ? "from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500" 
                                  : "from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500"
                              }`}
                              type="button"
                              aria-label="Open Canvas A4 Print Preview Modal"
                            >
                              <span>👁️</span> Print Preview (A4 Canvas)
                            </button>
                            <button
                              onClick={() => {
                                setIsSheetModalOpen(true);
                                applyPreset(selectedPresetId);
                              }}
                              className={`py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all outline-none shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer text-white bg-gradient-to-r ${
                                isDarkMode 
                                  ? "from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500" 
                                  : "from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500"
                              }`}
                              type="button"
                              aria-label="Format and Print multiple barcodes onto an A4 label sticker sheet"
                            >
                              <span>🖨️</span> A4 Label Sticker Sheets
                            </button>
                            <button
                              onClick={handleQuickSaveActiveProject}
                              className={`py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-[0.99] ${
                                isDarkMode
                                  ? "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-300"
                                  : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800"
                              }`}
                              type="button"
                              title="Save full barcode configuration (SKU, colors, scale, QR settings) into Saved Projects Vault"
                              aria-label="Save current configuration to Projects Vault"
                            >
                              <span>💾</span>
                              <span className="truncate">Save to Projects Vault</span>
                            </button>
                            <button
                              onClick={handleShareDirectLink}
                              className={`py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-[0.99] ${
                                isDarkMode
                                  ? "bg-slate-900/70 hover:bg-slate-800 border-slate-700 text-blue-400"
                                  : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-blue-700"
                              }`}
                              type="button"
                              title="Copy a direct shareable link for this exact SKU & Barcode Format (works in Excel & Google Sheets)"
                              aria-label="Copy Shareable Direct Barcode Link"
                            >
                              <span>🔗</span>
                              <span className="truncate">Copy Shareable Direct Link</span>
                            </button>
                            <button
                              onClick={() => {
                                handleCopy("svg");
                                saveToHistory(userInput, currentType);
                              }}
                              id="copySvgQuickBtn"
                              className={`py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-[0.99] sm:col-span-2 ${
                                isDarkMode
                                  ? "bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                                  : "bg-indigo-50 hover:bg-indigo-100 border-indigo-300 text-indigo-800"
                              }`}
                              type="button"
                              title="Copy lossless SVG markup directly to clipboard"
                              aria-label="Copy SVG Code to Clipboard"
                            >
                              <span>📄</span>
                              <span className="truncate">Copy SVG Code to Clipboard</span>
                            </button>
                        </div>

                        {lastDownloadedFormat && (
                          <div className="hidden lg:block mt-3">
                            {renderPostDownloadNextSteps()}
                          </div>
                        )}

                        <React.Suspense fallback={null}>
                          <IsoDataValidatorBox
                            isDarkMode={isDarkMode}
                            barcodeType={currentType}
                            data={userInput}
                            currentPath={currentPath}
                            onApplyFixedData={(fixedValue) => setUserInput(fixedValue)}
                            showToast={showToast}
                          />
                        </React.Suspense>
                    </div>
                </div>

                {/* Recently Generated History List section */}
                <section className={`p-4 sm:p-5 border rounded-2xl transition-all duration-300 mt-4 min-w-0 max-w-full overflow-hidden ${
                  isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                }`} aria-labelledby="recent-heading">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                        <div>
                          <h2 id="recent-heading" className={`text-sm font-bold flex items-center gap-1.5 uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                              <span>⏱️</span> Recently Generated
                          </h2>
                          <p className={`text-[11px] mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Stored in this browser only — clearing browser site data removes history.
                          </p>
                        </div>
                        {recentItems.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={handleExportHistoryCsv}
                              className="px-2.5 py-1 bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-500 text-[10px] font-extrabold uppercase tracking-wider rounded-lg cursor-pointer transition-all flex items-center gap-1 active:scale-95 whitespace-nowrap"
                              title="Download saved barcode history as CSV spreadsheet"
                              aria-label="Export recently generated history as CSV"
                            >
                              <span>📊</span> Export CSV
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBulkAddHistoryToQueue()}
                              className="px-2.5 py-1 bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-500 text-[10px] font-extrabold uppercase tracking-wider rounded-lg cursor-pointer transition-all flex items-center gap-1 active:scale-95 whitespace-nowrap"
                              title="Push all saved history items directly into Bulk Batch Generator input field"
                              aria-label="Add all recently generated items to Bulk Generator queue"
                            >
                              <span>📥</span> Bulk Add
                            </button>
                            <button 
                              type="button"
                              onClick={() => {
                                const pinnedOnly = recentItems.filter(i => i.pinned);
                                if (pinnedOnly.length > 0 && pinnedOnly.length < recentItems.length) {
                                  setRecentItems(pinnedOnly);
                                  try {
                                    localStorage.setItem("barcoderProRecentList", JSON.stringify(pinnedOnly));
                                  } catch (e) {}
                                  showToast("🧹 Unpinned history cleared (⭐ Pinned items preserved)!");
                                } else {
                                  setRecentItems([]);
                                  try {
                                    localStorage.removeItem("barcoderProRecentList");
                                  } catch (e) {}
                                  showToast("🧹 History cleared!");
                                }
                              }} 
                              aria-label="Clear unpinned recent barcode history"
                              className="text-[10px] font-extrabold text-rose-500 hover:text-rose-400 uppercase tracking-widest cursor-pointer whitespace-nowrap"
                            >
                              Clear All
                            </button>
                          </div>
                        )}
                    </div>

                    {recentItems.length > 0 && (
                        <div className="mb-3">
                            <label htmlFor="historySearchInput" className="sr-only">Search recent barcode history</label>
                            <input 
                              id="historySearchInput"
                              type="text"
                              value={historySearchQuery}
                              onChange={(e) => setHistorySearchQuery(e.target.value)}
                              placeholder="🔍 Search history (data or format)..."
                              aria-label="Search recent barcode history"
                              className={`w-full px-3.5 py-2 text-xs rounded-xl border transition-all duration-205 outline-none focus:ring-1 focus:ring-blue-500 ${
                                isDarkMode 
                                  ? "bg-slate-950/60 border-slate-800 text-slate-100 placeholder-slate-500" 
                                  : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                              }`}
                            />
                        </div>
                    )}
                    
                    {recentItems.length === 0 ? (
                      <div className={`text-center py-6 border border-dashed rounded-xl ${
                        isDarkMode ? "border-slate-800/80 text-slate-500" : "border-slate-200 text-slate-400"
                      }`}>
                        <p className="text-xs font-semibold">No recent history yet.</p>
                        <p className="text-[10px] mt-1 opacity-75">Click Generate, Download, Copy, or Print to save here. Star (★) frequent SKUs to pin them forever.</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                          {(() => {
                            const filtered = recentItems.filter(item => 
                              item.data.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
                              item.type.toLowerCase().includes(historySearchQuery.toLowerCase())
                            );
                            if (filtered.length === 0) {
                              return (
                                <div className="text-center py-6 opacity-60 text-xs">
                                  No matches found for "{historySearchQuery}"
                                </div>
                              );
                            }
                            return filtered.map((item) => {
                              const typeLabel = BARCODE_TYPES.find(t => t.id === item.type)?.name.split(" (")[0] || item.type;
                              return (
                                <div 
                                  key={item.id} 
                                  className={`flex items-center justify-between p-3 border rounded-xl group transition-all duration-200 min-w-0 ${
                                    item.pinned
                                      ? isDarkMode
                                        ? "bg-amber-500/5 border-amber-500/30 hover:bg-amber-500/10"
                                        : "bg-amber-50/60 border-amber-300/60 hover:bg-amber-50"
                                      : isDarkMode 
                                        ? "bg-slate-950/40 border-slate-850 hover:border-blue-500/30 hover:bg-slate-950/70" 
                                        : "bg-slate-50/50 border-slate-150 hover:border-blue-500/30 hover:bg-slate-50"
                                  }`}
                                >
                                  {/* Clickable info to re-load */}
                                  <button 
                                    type="button"
                                    onClick={() => {
                                      setCurrentType(item.type);
                                      setUserInput(item.data);
                                      showToast(`🔄 Loaded: ${item.data}`);
                                    }}
                                    className="flex-1 text-left flex items-center gap-2.5 min-w-0 pr-2 cursor-pointer focus:outline-none"
                                    title="Click to load back into generator"
                                    aria-label={`Load ${item.data} (${typeLabel}) into generator`}
                                  >
                                      {/* Icon representation */}
                                      <div className={`p-1.5 rounded-lg flex items-center justify-center shrink-0 ${
                                        isDarkMode ? "bg-slate-900 text-blue-400" : "bg-blue-50 text-blue-600"
                                      }`}>
                                          {item.type === "QR" ? (
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h3m-3-3H8m4 3H8m0 4h.5M4 8h.5m0-4H4M4 12h.5M4 16h.5M4 20h.5M20 4h.5m0 4H20M20 12h.5M20 16h.5M20 20h.5" />
                                            </svg>
                                          ) : (
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                            </svg>
                                          )}
                                      </div>
                                      <div className="min-w-0">
                                          <p className={`text-xs font-bold truncate ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                                            {item.data}
                                          </p>
                                          <p className={`text-[10px] font-bold opacity-60 truncate ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                                            {typeLabel}{item.pinned ? " • Pinned" : ""}
                                          </p>
                                      </div>
                                  </button>

                                  {/* Inline Quick Action buttons */}
                                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          togglePinHistoryItem(item.id);
                                          showToast(item.pinned ? "☆ Unpinned SKU" : "⭐ Pinned SKU to top of history!");
                                        }}
                                        className={`p-1.5 rounded-lg transition-colors cursor-pointer text-xs leading-none ${
                                          item.pinned
                                            ? "bg-amber-500/20 border border-amber-500/40 text-amber-400"
                                            : isDarkMode
                                              ? "bg-slate-900 border border-slate-850 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400"
                                              : "bg-white border border-slate-200 hover:bg-amber-50 text-slate-400 hover:text-amber-500"
                                        }`}
                                        title={item.pinned ? "Unpin favorite SKU" : "Pin favorite SKU so Clear All never deletes it"}
                                        aria-label={item.pinned ? `Unpin ${item.data}` : `Pin ${item.data}`}
                                      >
                                        {item.pinned ? "★" : "☆"}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleBulkAddHistoryToQueue([item]);
                                        }}
                                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                          isDarkMode 
                                            ? "bg-slate-900 border border-slate-850 hover:bg-blue-500/10 hover:border-blue-500/20 text-slate-400 hover:text-blue-400" 
                                            : "bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-slate-500 hover:text-blue-600"
                                        }`}
                                        title="Add item to Bulk Generator queue"
                                        aria-label={`Add ${item.data} (${typeLabel}) to Bulk Generator queue`}
                                      >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        </svg>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          triggerInstantDownloadOfItem(item.data, item.type);
                                        }}
                                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                          isDarkMode 
                                            ? "bg-slate-900 border border-slate-850 hover:bg-emerald-500/10 hover:border-emerald-500/20 text-slate-400 hover:text-emerald-400" 
                                            : "bg-white border border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 text-slate-500 hover:text-emerald-600"
                                        }`}
                                        title="Download PNG instantly"
                                        aria-label={`Download ${item.data} (${typeLabel}) as PNG`}
                                      >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setRecentItems(prev => {
                                            const updated = prev.filter(x => x.id !== item.id);
                                            try {
                                              localStorage.setItem("barcoderProRecentList", JSON.stringify(updated));
                                            } catch (err) {}
                                            return updated;
                                          });
                                          showToast("🗑️ Removed from history");
                                        }}
                                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                          isDarkMode 
                                            ? "bg-slate-900 border border-slate-850 hover:bg-rose-500/10 hover:border-rose-500/20 text-slate-400 hover:text-rose-400" 
                                            : "bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600"
                                        }`}
                                        title="Remove from history"
                                        aria-label={`Remove ${item.data} (${typeLabel}) from history`}
                                      >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                      </button>
                                  </div>
                              </div>
                            );
                            });
                          })()}
                      </div>
                    )}
                </section>

            </div>

            {/* COLUMN RIGHT: Informational panel with Trust Badges, Interactive Review, and SEO expandable details */}
            <div className="lg:col-span-5 space-y-6 min-w-0 max-w-full">

                {/* Dynamic Trust markers list */}
                <section className={`p-5 border rounded-2xl transition-all duration-300 ${
                  isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                }`} aria-labelledby="features-heading">
                    <h2 id="features-heading" className={`text-lg font-bold mb-3 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>✨ Why Choose Barcoder Pro?</h2>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> Free Core Tool
                        </div>
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> No Registration
                        </div>
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> Instant Download
                        </div>
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> Mobile Friendly
                        </div>
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> 18+ Formats
                        </div>
                        <div className={`p-3 rounded-lg font-semibold ${isDarkMode ? "bg-slate-800/50 text-slate-400" : "bg-slate-100 text-slate-750"}`}>
                          <span className="text-blue-500 font-bold mr-1">✓</span> Privacy Safe
                        </div>
                    </div>
                </section>

                {/* Real Review Section with Interactive Rating Evaluation */}
                <section className={`p-5 border rounded-2xl transition-all duration-300 ${
                  isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                }`} aria-labelledby="reviews-heading">
                    <h2 id="reviews-heading" className={`text-lg font-bold mb-3 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>⭐ Rate Barcoder Pro</h2>
                    <div className={`rounded-xl p-4 transition-all duration-300 ${
                      isDarkMode 
                        ? "bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800" 
                        : "bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 shadow-sm"
                    }`}>
                        <div className="flex justify-between items-start mb-3 flex-wrap gap-3">
                            <div>
                                {reviewCount > 0 ? (
                                    <div className="rating-badge">
                                        <span>★</span> <span id="avgRating">{avgRating.toFixed(1)}</span> / 5.0
                                    </div>
                                ) : (
                                    <div className={`text-xs font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                                        No verified rating yet
                                    </div>
                                )}
                                <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                                  {reviewCount > 0 ? (
                                    <>Based on <span className="font-bold">{reviewCount.toLocaleString()}</span> verified merchant reviews</>
                                  ) : (
                                    <>Be the first merchant to rate!</>
                                  )}
                                </p>
                            </div>
                            
                            {/* User Rating stars elements with hover interaction state mapping */}
                            <div className="star-rating" id="starRating">
                              {[1, 2, 3, 4, 5].map((sVal) => {
                                const isLit = hoverRating > 0 ? sVal <= hoverRating : sVal <= selectedRating;
                                return (
                                  <span 
                                    key={sVal} 
                                    onClick={() => handleStarRatingClick(sVal)}
                                    onMouseEnter={() => setHoverRating(sVal)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className={`star ${isLit ? "active text-amber-400" : "text-slate-300"}`}
                                    role="button"
                                    aria-label={`Select ${sVal} Star`}
                                  >
                                    ★
                                  </span>
                                );
                              })}
                            </div>
                        </div>
                        <p id="reviewMessage" className={`text-xs mb-3 transition-colors ${messageColor}`}>{reviewMessage}</p>
                        <button onClick={handleReviewSubmit} id="submitReviewBtn" className="review-btn w-full font-bold cursor-pointer">Submit Your Review ★</button>
                    </div>
                </section>

                {/* Adsterra 300x250 Medium Rectangle (Code 1) */}
                {isNonCriticalReady && (
                  <React.Suspense fallback={null}>
                    <AdsterraRectangle300x250 onNavigateInternal={navigate} />
                  </React.Suspense>
                )}

                {/* Expandable SEO Details panel */}
                <div className="seo-collapsible">
                    <button 
                      onClick={() => setIsSeoExpanded(!isSeoExpanded)}
                      className={`seo-toggle ${
                        isDarkMode 
                          ? "bg-slate-900/50 hover:bg-slate-900/80 border-slate-800" 
                          : "bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-sm"
                      }`}
                      aria-label="Show SEO Content"
                    >
                        <span>📘</span> Learn More About Barcodes
                        <span className="ml-1 text-[9px]">{isSeoExpanded ? "▲" : "▼"}</span>
                    </button>
                    
                    {isSeoExpanded && (
                      <div id="seoContent" className={`seo-content rounded-xl p-5 border transition-all duration-300 ${
                        isDarkMode 
                          ? "bg-[#0f172a]/60 border-slate-800"
                          : "bg-white border-slate-200 shadow-sm"
                      }`}>
                          <h3 className={`text-base font-bold mb-2 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>📦 What is a Barcode?</h3>
                          <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} mb-4`}>A barcode is a machine-readable optical label that contains information about the item to which it is attached. Barcodes store data using variable-width lines and spaces, and are scanned by optical readers. They are essential for retail, inventory management, logistics, and product tracking. Barcoder Pro supports 18+ barcode formats including Code 128, EAN-13, and UPC-A.</p>
                          
                          <h3 className={`text-base font-bold mb-2 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>📱 What is a QR Code?</h3>
                          <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} mb-4`}>QR Code (Quick Response Code) is a two-dimensional matrix barcode that can store URLs, text, contact information, and more. QR codes are widely used for marketing, contactless payments, product authentication, and digital ticketing. Unlike linear barcodes, QR codes can store up to 4,296 alphanumeric characters.</p>
                          
                          <h3 className={`text-base font-bold mb-2 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>🔢 What is Code 128?</h3>
                          <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} mb-4`}>Code 128 is a high-density linear barcode used extensively in retail, logistics, and inventory management. It supports all 128 ASCII characters, making it one of the most versatile barcode symbologies. Code 128 is the industry standard for shipping labels, GS1-128, and warehouse management systems.</p>
                          
                          <h3 className={`text-base font-bold mb-2 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>⚙️ How Does Barcode Generator Work?</h3>
                          <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} mb-4`}>Our barcode generator runs locally in your browser. Enter your data, select a barcode format, and the tool converts your input into a barcode image using client-side JavaScript libraries without uploading barcode payloads to our server.</p>
                          
                          <h3 className={`text-base font-bold mb-2 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>📊 Supported Barcode Types</h3>
                          <ul className={`text-xs space-y-1 ${isDarkMode ? "text-slate-400" : "text-slate-650"}`}>
                              <li>✓ Code 128 - Standard for retail & logistics</li>
                              <li>✓ Code 39 - Industrial & military applications</li>
                              <li>✓ EAN-13 - International product barcodes</li>
                              <li>✓ EAN-8 - Small product barcodes</li>
                              <li>✓ UPC-A - USA/Canada retail barcodes</li>
                              <li>✓ ITF - Packaging & logistics</li>
                              <li>✓ QR Code - Marketing & URLs</li>
                              <li>✓ PDF417 - ID cards & transport</li>
                              <li>✓ DataMatrix - Electronics & small items</li>
                              <li>✓ Aztec - Travel tickets & boarding passes</li>
                          </ul>
                      </div>
                    )}
                </div>

            </div>

        </div>

        {/* Concise SEO Intro Block (single block; duplicate About/Why/FAQ removed) */}
        <section className={`mt-10 p-5 sm:p-6 border rounded-2xl transition-all duration-300 ${
          isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
        }`} id="seo-heading">
            <h2 className={`text-lg sm:text-xl font-extrabold mb-2 ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>Free Online Barcode &amp; QR Code Generator</h2>
            <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                <strong>Barcoder Pro</strong> generates 1D and 2D barcodes locally in your browser, including <strong>Code 128, Code 39, EAN-13, EAN-8, UPC-A, ITF, QR Code, PDF417, DataMatrix, and Aztec</strong>.
                Useful for retail inventory, packaging labels, and warehouse tracking — free core tool, no registration, instant PNG download, and mobile-friendly.
            </p>
        </section>

        {/* Below-Fold Ads, AEO Specs & Educational Manual (Code-split & deferred past critical Hero/Barcode LCP) */}
        {isNonCriticalReady && (
          <React.Suspense fallback={null}>
            <AdsterraResponsiveBanner onNavigateInternal={navigate} />
            <SymbologyAeoCard
              currentPath={currentPath}
              currentType={currentType}
              currentData={userInput}
              isDarkMode={isDarkMode}
              navigate={navigate}
              showToast={showToast}
            />
            <EducationalGuide isDarkMode={isDarkMode} navigate={navigate} />
            <AdsterraNativeBanner onNavigateInternal={navigate} />
          </React.Suspense>
        )}

        {/* Enterprise Barcode Suite Quick Modules (100% Domain-Agnostic) */}
        <div className={`mt-10 w-full max-w-full overflow-hidden border-y py-5 rounded-xl transition-all duration-300 ${
          isDarkMode 
            ? "bg-slate-950 border-slate-800 shadow-inner" 
            : "bg-slate-105 border-slate-300 shadow-sm"
        }`}>
            <p className="text-center text-[10px] font-bold text-yellow-500 mb-3 tracking-[0.3em] uppercase">Integrated Enterprise Barcode Modules</p>
            <div className="marquee-content">
                <a href="/code128-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/code128-generator"); } }} className="marquee-item group" title="Code 128 Logistics Suite">
                    <p className={`text-sm font-bold transition-colors ${isDarkMode ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"}`}>Code 128 Logistics</p>
                    <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-600"}`}>/code128-generator</p>
                </a>
                <a href="/ean13-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/ean13-generator"); } }} className="marquee-item group" title="EAN-13 Global Retail">
                    <p className={`text-sm font-bold transition-colors ${isDarkMode ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"}`}>EAN-13 Retail POS</p>
                    <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-600"}`}>/ean13-generator</p>
                </a>
                <a href="/gs1-barcode-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/gs1-barcode-generator"); } }} className="marquee-item group" title="GS1-128 Supply Chain">
                    <p className={`text-sm font-bold transition-colors ${isDarkMode ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"}`}>GS1-128 Supply Chain</p>
                    <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-600"}`}>/gs1-barcode-generator</p>
                </a>
                <a href="/qr-code-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/qr-code-generator"); } }} className="marquee-item group" title="Smart QR Code Studio">
                    <p className={`text-sm font-bold transition-colors ${isDarkMode ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"}`}>Smart QR Studio</p>
                    <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-600"}`}>/qr-code-generator</p>
                </a>
                <a href="/bulk-barcode-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/bulk-barcode-generator"); } }} className="marquee-item group" title="Bulk CSV & ZIP Creator">
                    <p className={`text-sm font-bold transition-colors ${isDarkMode ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"}`}>Bulk CSV &amp; ZIP</p>
                    <p className={`text-[9px] ${isDarkMode ? "text-slate-500" : "text-slate-600"}`}>/bulk-barcode-generator</p>
                </a>
            </div>
        </div>
         </>
         )}

      </main>

      {/* Professional Modern Website Footer */}
      <footer className={`w-full max-w-full overflow-hidden border-t pt-12 pb-8 px-4 sm:px-8 mt-16 transition-colors duration-300 ${
        isDarkMode 
          ? "bg-slate-950/90 border-slate-800 text-slate-300" 
          : "bg-slate-900 border-slate-800 text-slate-200"
      }`} role="contentinfo">
        <div className="max-w-7xl mx-auto">
          {/* Main 5-column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-800/80">
            
            {/* Column 1: Brand & Mission */}
            <div className="space-y-4 md:col-span-1 lg:col-span-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-base shadow-md shadow-blue-500/20 shrink-0">
                  B
                </div>
                <span className="text-lg font-black tracking-tight text-white uppercase truncate">BARCODER PRO</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Free, privacy-first barcode & QR code engine for retail, logistics, e-commerce, and industrial asset management. High-res vector exports, local browser processing, and zero tracking.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg w-fit max-w-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                <span className="truncate">100% Client-Side Private Engine</span>
              </div>
            </div>

            {/* Column 2: Generator Tools Suite */}
            <div className="space-y-3 min-w-0">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-blue-400">Barcode Suite</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-400">
                <li>
                  <a href="/code128-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/code128-generator"); setIsAutoDetectEnabled(false); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Code 128 Barcode Generator
                  </a>
                </li>
                <li>
                  <a href="/ean13-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/ean13-generator"); setIsAutoDetectEnabled(false); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    EAN-13 Product Barcodes
                  </a>
                </li>
                <li>
                  <a href="/upca-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/upca-generator"); setIsAutoDetectEnabled(false); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    UPC-A Retail Symbology
                  </a>
                </li>
                <li>
                  <a href="/gs1-barcode-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/gs1-barcode-generator"); setIsAutoDetectEnabled(false); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    GS1-128 Supply Chain Barcodes
                  </a>
                </li>
                <li>
                  <a href="/qr-code-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/qr-code-generator"); setIsAutoDetectEnabled(false); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Custom QR Code Maker
                  </a>
                </li>
                <li>
                  <a href="/barcode-scanner" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/barcode-scanner"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Online Web Camera Scanner
                  </a>
                </li>
                <li>
                  <a href="/bulk-barcode-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/bulk-barcode-generator"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Bulk Batch Barcode Creator
                  </a>
                </li>
                <li>
                  <a href="/saved-projects" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/saved-projects"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    ⭐ Saved Projects Vault
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => setIsSheetModalOpen(true)} className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 text-left">
                    🖨️ A4 Label Printing Wizard
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Blog & Knowledge Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-blue-400">Blog &amp; Knowledge Base</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-400">
                <li>
                  <a href="/blog" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/blog"); } }} className="hover:text-white transition-colors cursor-pointer no-underline flex items-center gap-1.5">
                    <span>📰</span> Barcode Blog &amp; Guides
                  </a>
                </li>
                <li>
                  <a href="/blog/gs1-guide" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/blog/gs1-guide"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    GS1 Barcode Compliance
                  </a>
                </li>
                <li>
                  <a href="/blog/ean13-vs-code128" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/blog/ean13-vs-code128"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    EAN-13 vs Code 128 Comparison
                  </a>
                </li>
                <li>
                  <a href="/blog/barcode-scanner-app-guide" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/blog/barcode-scanner-app-guide"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Camera Scanner Best Practices
                  </a>
                </li>
                <li>
                  <a href="/blog/print-quality-dpi-guide" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/blog/print-quality-dpi-guide"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Barcode Print Quality &amp; DPI
                  </a>
                </li>
                <li>
                  <a href="/pricing" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/pricing"); } }} className="hover:text-white transition-colors cursor-pointer no-underline flex items-center gap-1.5 text-emerald-400 font-bold">
                    <span>💳</span> Free Forever (Supported by Ads)
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Company & Support */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-blue-400">Company &amp; Support</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-400">
                <li>
                  <a href="/about-us" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/about-us"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    About Us &amp; Mission
                  </a>
                </li>
                <li>
                  <a href="/author" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/author"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Author &amp; Engineering Bio
                  </a>
                </li>
                <li>
                  <a href="/contact-us" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/contact-us"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Contact Support
                  </a>
                </li>
                <li>
                  <a href="/faq" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/faq"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Help Center &amp; FAQ
                  </a>
                </li>
                <li>
                  <a href="/feedback" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/feedback"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    ⭐ User Feedback &amp; Ratings
                  </a>
                </li>
                <li>
                  <a href="/pricing" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/pricing"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    ✅ Free Forever, Supported by Ads
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => setIsReferralModalOpen(true)} className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 text-left">
                    🎁 Share &amp; Refer
                  </button>
                </li>
                <li>
                  <a href="/developer-sdk" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/developer-sdk"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    💻 Developer JS SDK &amp; Docs
                  </a>
                </li>

                {/* Owner Protected Resources (Visible Only After In-Memory Owner Verification) */}
                {isOwnerAuth && (
                  <li className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">👑 Owner Portal Active</span>
                      <button type="button" onClick={handleOwnerLogout} className="text-[10px] text-slate-400 hover:text-rose-400 cursor-pointer">Lock</button>
                    </div>
                    <div>
                      <button type="button" onClick={() => triggerOwnerGate("fleet")} className="hover:text-emerald-300 transition-colors cursor-pointer bg-transparent border-none p-0 text-left text-emerald-300 text-xs font-bold">
                        ⚙️ Owner Command Center
                      </button>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            {/* Column 5: Legal & Policy */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-blue-400">Legal &amp; Governance</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-400">
                <li>
                  <a href="/privacy-policy" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/privacy-policy"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms-of-service" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/terms-of-service"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="/editorial-policy" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/editorial-policy"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Editorial Policy
                  </a>
                </li>
                <li>
                  <a href="/cookies-policy" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/cookies-policy"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Cookies Policy
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("barcoder:open-cookie-banner"))}
                    className="hover:text-white transition-colors cursor-pointer no-underline text-left bg-transparent border-0 p-0 text-slate-400 text-xs"
                    title="Change or withdraw cookie and ad preferences"
                  >
                    Cookie Settings
                  </button>
                </li>
                <li>
                  <a href="/refund-policy" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/refund-policy"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Refund Policy
                  </a>
                </li>
                <li>
                  <a href="/disclaimer" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/disclaimer"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Print Disclaimer
                  </a>
                </li>
                {isOwnerAuth && (
                  <li>
                    <a href="/sitemap" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/sitemap"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                      HTML Sitemap (Owner)
                    </a>
                  </li>
                )}
                <li>
                  <a href="/search" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/search"); } }} className="hover:text-white transition-colors cursor-pointer no-underline">
                    Search Tools &amp; Guides
                  </a>
                </li>
              </ul>
            </div>

          </div>

          {/* Single All Formats Link (keeps footer clean; all 18 format links remain reachable via /search & prerendered index) */}
          <nav
            aria-label="Barcode Formats Directory"
            className="pt-5 pb-3 border-t border-slate-800/80 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-[11px] text-slate-400"
          >
            <a
              href="/search"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  navigate("/search");
                }
              }}
              className="font-bold text-blue-400 hover:text-white transition-colors cursor-pointer no-underline whitespace-nowrap"
            >
              All Formats →
            </a>
          </nav>

          {/* Programmatic B2B Solutions Links */}
          <div className="pt-4 pb-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-2 text-[11px] leading-relaxed text-slate-400">
            <span className="font-bold text-slate-300 uppercase tracking-wider whitespace-nowrap">Solutions:</span>
            <a href="/sku-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/sku-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">SKU Generator</a>
            <a href="/courier-logistics-barcode-labels" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/courier-logistics-barcode-labels"); } }} className="hover:text-white no-underline whitespace-nowrap">Courier Labels</a>
            <a href="/warehouse-inventory-audit-scanner" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/warehouse-inventory-audit-scanner"); } }} className="hover:text-white no-underline whitespace-nowrap">Warehouse Audit</a>
            <a href="/amazon-fba-fnsku-label-maker" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/amazon-fba-fnsku-label-maker"); } }} className="hover:text-white no-underline whitespace-nowrap">Amazon FNSKU</a>
            <a href="/retail-mrp-sticker-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/retail-mrp-sticker-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">Retail MRP Stickers</a>
            <a href="/upi-qr-standee-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/upi-qr-standee-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">UPI QR Standee</a>
            <a href="/wifi-qr-card-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/wifi-qr-card-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">Wi-Fi QR Card</a>
            <a href="/csv-mrp-barcode-label-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/csv-mrp-barcode-label-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">CSV MRP Booklet</a>
            <a href="/thermal-roll-barcode-label-pdf" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/thermal-roll-barcode-label-pdf"); } }} className="hover:text-white no-underline whitespace-nowrap">Thermal Roll PDF</a>
            <a href="/4x6-shipping-label-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/4x6-shipping-label-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">4×6 Shipping Label</a>
            <a href="/barcode-scan-verifier" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/barcode-scan-verifier"); } }} className="hover:text-white no-underline whitespace-nowrap">Scan Verifier</a>
            <a href="/jewelry-apparel-pharmacy-barcode-tags" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/jewelry-apparel-pharmacy-barcode-tags"); } }} className="hover:text-white no-underline whitespace-nowrap">Jewelry &amp; Apparel Tags</a>
            <a href="/csv-thermal-roll-mini-tag-batch-generator" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/csv-thermal-roll-mini-tag-batch-generator"); } }} className="hover:text-white no-underline whitespace-nowrap">CSV Thermal Batch</a>
            <a href="/gs1-supply-chain-labels" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate("/gs1-supply-chain-labels"); } }} className="hover:text-white no-underline whitespace-nowrap">GS1 Supply Chain</a>
          </div>

          {/* Bottom Row: Made in India & Copyright */}
          <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <svg
                viewBox="0 0 20 14"
                width="20"
                height="14"
                role="img"
                aria-label="Flag of India"
                className="w-5 h-3.5 opacity-90 rounded-[2px] shadow-xs shrink-0"
              >
                <rect width="20" height="4.67" fill="#FF9933" />
                <rect y="4.67" width="20" height="4.67" fill="#FFFFFF" />
                <rect y="9.33" width="20" height="4.67" fill="#138808" />
                <circle cx="10" cy="7" r="1.75" fill="none" stroke="#000080" strokeWidth="0.45" />
                <circle cx="10" cy="7" r="0.35" fill="#000080" />
                <g stroke="#000080" strokeWidth="0.22">
                  <line x1="10" y1="5.25" x2="10" y2="8.75" />
                  <line x1="8.25" y1="7" x2="11.75" y2="7" />
                  <line x1="8.76" y1="5.76" x2="11.24" y2="8.24" />
                  <line x1="11.24" y1="5.76" x2="8.76" y2="8.24" />
                </g>
              </svg>
              <p className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Made in India <span className="text-slate-500 mx-1">|</span> Serving Worldwide 🌍
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3">
              <p className="text-xs text-slate-400 font-medium">
                © 2026 Barcoder Pro <span className="mx-1">•</span> Global Barcode Generator Engine
              </p>
            </div>
          </div>

        </div>
      </footer>

      {/* Footer Info Tab modal overlay rendering */}
      {activeDropdown && (
        <>
          <div className="dropdown-overlay animate-fade" onClick={() => setActiveDropdown(null)}></div>
          <div className="info-dropdown">
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
                  <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">{REAL_DATA[activeDropdown].title}</span>
                  <button 
                    onClick={() => setActiveDropdown(null)} 
                    className="relative after:content-[''] after:absolute after:-inset-2 text-slate-400 hover:text-white font-bold text-xs flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                    aria-label="Close information dialog"
                  >
                    ✕
                  </button>
              </div>
              <div className="text-slate-200 text-xs leading-relaxed mt-2" dangerouslySetInnerHTML={{ __html: sanitizeStaticHtml(REAL_DATA[activeDropdown].content) }}></div>
          </div>
        </>
      )}

      {/* Type selection selector popup modal */}
      {isTypeModalOpen && (
        <div className="modal-overlay" onClick={() => { setIsTypeModalOpen(false); setTypeSearchQuery(""); }}>
            <div className="modal-content w-[94%] sm:w-[90%] max-w-[440px]" onClick={(e) => e.stopPropagation()}>
                <div className="px-3.5 sm:px-6 py-3 bg-slate-50 text-[11px] sm:text-[12px] font-extrabold text-slate-500 uppercase tracking-wide sm:tracking-wider border-b border-slate-100 flex justify-between items-center gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <span className="whitespace-nowrap">SELECT BARCODE FORMAT</span>
                    <span className="text-[10px] bg-blue-950/80 text-blue-400 border border-blue-800/40 px-2 sm:px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider sm:tracking-widest shrink-0">
                      {BARCODE_TYPES.length} Active
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setIsTypeModalOpen(false); setTypeSearchQuery(""); }}
                    aria-label="Close barcode format selector"
                    className="relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 font-bold cursor-pointer text-xs transition-colors shrink-0"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-3 border-b border-slate-100 bg-white">
                  <label htmlFor="typeModalSearchInput" className="sr-only">Search barcode format</label>
                  <input
                    id="typeModalSearchInput"
                    type="text"
                    value={typeSearchQuery}
                    onChange={(e) => setTypeSearchQuery(e.target.value)}
                    placeholder="🔍 Search barcode format (e.g., Code 128, EAN, ISBN, Wi-Fi, Postal)..."
                    aria-label="Search barcode format"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                    autoFocus
                  />
                </div>
                <div className="max-h-[380px] overflow-y-auto p-3 min-w-0 max-w-full bg-slate-900" role="group" aria-label="Select barcode symbology format">
                  {(() => {
                    const filteredTypes = BARCODE_TYPES.filter(type =>
                      type.name.toLowerCase().includes(typeSearchQuery.toLowerCase()) ||
                      type.id.toLowerCase().includes(typeSearchQuery.toLowerCase())
                    );
                    if (filteredTypes.length === 0) {
                      return (
                        <div className="p-6 text-center text-xs text-slate-400 font-medium">
                          No barcode formats matching "{typeSearchQuery}"
                        </div>
                      );
                    }
                    return (
                      <div className="grid grid-cols-2 gap-2 min-w-0 max-w-full">
                        {renderSymbologyFormatButtons(
                          filteredTypes,
                          (typeId) => handleSelectSymbology(typeId, true),
                          true,
                          true
                        )}
                      </div>
                    );
                  })()}
                </div>
            </div>
        </div>
      )}

      {/* Bulk format selection selector listbox popup modal */}
      {isBulkTypeModalOpen && (
        <div className="modal-overlay" onClick={() => { setIsBulkTypeModalOpen(false); setTypeSearchQuery(""); }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="px-6 py-3 bg-slate-50 text-[12px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-100 flex justify-between items-center">
                  <span>SELECT BULK BARCODE FORMAT</span>
                  <button
                    type="button"
                    onClick={() => { setIsBulkTypeModalOpen(false); setTypeSearchQuery(""); }}
                    aria-label="Close bulk barcode format selector"
                    className="relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 font-bold cursor-pointer text-xs transition-colors shrink-0"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-3 border-b border-slate-100 bg-white">
                  <label htmlFor="bulkTypeModalSearchInput" className="sr-only">Search bulk barcode format</label>
                  <input
                    id="bulkTypeModalSearchInput"
                    type="text"
                    value={typeSearchQuery}
                    onChange={(e) => setTypeSearchQuery(e.target.value)}
                    placeholder="🔍 Search barcode format..."
                    aria-label="Search bulk barcode format"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                    autoFocus
                  />
                </div>
                <div className="max-h-[380px] overflow-y-auto" role="listbox">
                  {BARCODE_TYPES.filter(type => 
                    type.name.toLowerCase().includes(typeSearchQuery.toLowerCase()) || 
                    type.id.toLowerCase().includes(typeSearchQuery.toLowerCase())
                  ).length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 font-medium">
                      No barcode formats matching "{typeSearchQuery}"
                    </div>
                  ) : (
                    BARCODE_TYPES.filter(type => 
                      type.name.toLowerCase().includes(typeSearchQuery.toLowerCase()) || 
                      type.id.toLowerCase().includes(typeSearchQuery.toLowerCase())
                    ).map((type) => (
                      <div 
                        key={type.id} 
                        onClick={() => {
                          setBulkFormat(type.id);
                          setIsBulkTypeModalOpen(false);
                          setTypeSearchQuery("");
                        }}
                        className="option-row hover:bg-slate-50 cursor-pointer" 
                        role="option" 
                        aria-selected={bulkFormat === type.id}
                      >
                          <span className="option-label text-slate-900">{type.name}</span>
                          <div className={`custom-radio ${bulkFormat === type.id ? "active" : ""}`}></div>
                      </div>
                    ))
                  )}
                </div>
            </div>
        </div>
      )}

      {/* A4 Sheet Label Printer Configuration Wizard Modal */}
      {isSheetModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[1500] flex items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={() => setIsSheetModalOpen(false)}>
            <div 
              className={`w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[92vh] border ${
                isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`} 
              onClick={(e) => e.stopPropagation()}
            >
                {/* Left side: parameters controls */}
                <div className={`w-full md:w-[420px] p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 border-b md:border-b-0 md:border-r ${
                  isDarkMode ? "border-slate-800 bg-slate-900/30" : "border-slate-200 bg-white"
                }`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xl">🖨️</span>
                              <h2 className="text-base sm:text-lg font-extrabold tracking-tight">A4 Sheet Label Printer</h2>
                            </div>
                            <p className={`text-[10px] leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                              Arrange multiple barcodes in standard sticker setups to print perfect physical labels easily.
                            </p>
                        </div>
                        <button 
                          type="button"
                          onClick={() => setIsSheetModalOpen(false)}
                          className="relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-xs transition-colors cursor-pointer shrink-0"
                          aria-label="Close A4 Label Wizard"
                          title="Close A4 Label Wizard"
                        >
                          ✕
                        </button>
                    </div>

                    {/* Template presets picker list */}
                    <div className="space-y-1.5">
                        <label className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                          Select Template Label Preset
                        </label>
                        <select 
                          value={selectedPresetId}
                          onChange={(e) => applyPreset(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
                            isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                            {SHEET_PRESETS.map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Dimensions & Grid Configuration Controls */}
                    <div className={`p-3.5 rounded-2xl border space-y-3.5 ${
                      isDarkMode ? "bg-slate-950/65 border-slate-850" : "bg-slate-50 border-slate-150"
                    }`}>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase text-blue-500 tracking-wide">Grid & Layout Dimensions</span>
                          {selectedPresetId !== "custom" && (
                            <button 
                              onClick={() => setSelectedPresetId("custom")}
                              className="text-[9px] text-indigo-500 font-extrabold uppercase hover:underline"
                            >
                              Unlock Manual Values
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Grid Columns</label>
                                <input 
                                  type="number" 
                                  min="1" 
                                  max="12"
                                  disabled={selectedPresetId !== "custom"}
                                  value={sheetCols}
                                  onChange={(e) => setSheetCols(Math.max(1, parseInt(e.target.value) || 1))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Grid Rows</label>
                                <input 
                                  type="number" 
                                  min="1" 
                                  max="25"
                                  disabled={selectedPresetId !== "custom"}
                                  value={sheetRows}
                                  onChange={(e) => setSheetRows(Math.max(1, parseInt(e.target.value) || 1))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Label Width (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.1" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={labelWidthMm}
                                  onChange={(e) => setLabelWidthMm(Math.max(1, parseFloat(e.target.value) || 1))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Label Height (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.1" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={labelHeightMm}
                                  onChange={(e) => setLabelHeightMm(Math.max(1, parseFloat(e.target.value) || 1))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Left/Right Margin (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.5" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={marginLeftMm}
                                  onChange={(e) => setMarginLeftMm(Math.max(0, parseFloat(e.target.value) || 0))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Top/Bottom Margin (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.5" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={marginTopMm}
                                  onChange={(e) => setMarginTopMm(Math.max(0, parseFloat(e.target.value) || 0))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Col Spacing (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.5" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={gapHorizontalMm}
                                  onChange={(e) => setGapHorizontalMm(Math.max(0, parseFloat(e.target.value) || 0))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-bold opacity-75 block mb-1">Row Spacing (mm)</label>
                                <input 
                                  type="number" 
                                  step="0.5" 
                                  disabled={selectedPresetId !== "custom"}
                                  value={gapVerticalMm}
                                  onChange={(e) => setGapVerticalMm(Math.max(0, parseFloat(e.target.value) || 0))}
                                  className={`w-full p-2 rounded-lg border text-xs font-semibold text-center ${
                                    isDarkMode ? "bg-slate-905 border-slate-800 text-white" : "bg-white border-slate-250"
                                  } disabled:opacity-50`}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Data Distribution options */}
                    <div className="space-y-3">
                        <label className={`text-[10px] font-bold uppercase tracking-wider block ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                          Data Layout Flow Mode
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => { setFillMode("repeat"); setTotalCopiesToPrint(sheetCols * sheetRows); }}
                              className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-colors cursor-pointer ${
                                fillMode === "repeat"
                                  ? "bg-blue-600 border-blue-600 text-white"
                                  : isDarkMode ? "bg-slate-900 border-slate-800 hover:bg-slate-800/50 text-slate-300" : "bg-slate-100 border-slate-200 hover:bg-slate-200/55 text-slate-700"
                              }`}
                            >
                                Repeat Active
                            </button>
                            <button
                              type="button"
                              disabled={recentItems.length === 0}
                              onClick={() => { setFillMode("sequential"); setTotalCopiesToPrint(Math.max(recentItems.length, sheetCols * sheetRows)); }}
                              className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-colors cursor-pointer ${
                                fillMode === "sequential"
                                  ? "bg-blue-600 border-blue-600 text-white"
                                  : isDarkMode ? "bg-slate-900 border-slate-800 hover:bg-slate-800/50 text-slate-300" : "bg-slate-105 border-slate-200 hover:bg-slate-205 text-slate-700"
                              } disabled:opacity-40`}
                            >
                                Recycle History ({recentItems.length})
                            </button>
                        </div>
                    </div>

                    {/* Intelligent label offset and capacity numbers */}
                    <div className="grid grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold block opacity-85">
                              Skip Empty Cells
                            </label>
                            <input 
                              type="number" 
                              min="0" 
                              max={(sheetCols * sheetRows) - 1}
                              value={skipLabelsCount}
                              onChange={(e) => setSkipLabelsCount(Math.min((sheetCols * sheetRows) - 1, Math.max(0, parseInt(e.target.value) || 0)))}
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${
                                isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-slate-50 border-slate-205 text-slate-800"
                              }`}
                              title="Skip a certain number of starting labels. Perfect for partially used sheets."
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold block opacity-85">
                              Total Barcodes
                            </label>
                            <input 
                              type="number" 
                              min="1" 
                              max="120"
                              value={totalCopiesToPrint}
                              onChange={(e) => setTotalCopiesToPrint(Math.min(120, Math.max(1, parseInt(e.target.value) || 1)))}
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${
                                isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-slate-50 border-slate-205 text-slate-800"
                              }`}
                            />
                        </div>
                    </div>

                    {/* Borders and text options toggle lists */}
                    <div className="flex flex-col gap-2 mt-1">
                        <label className={`flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                          isDarkMode ? "text-slate-300" : "text-slate-700"
                        }`}>
                          <input 
                            type="checkbox" 
                            checked={showSafePrintZone} 
                            onChange={(e) => setShowSafePrintZone(e.target.checked)}
                            className="rounded accent-blue-500 text-white cursor-pointer w-4 h-4"
                          />
                          <span>Show Safe Print Zone (5mm hardware margin guide)</span>
                        </label>
                        <label className={`flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                          isDarkMode ? "text-slate-300" : "text-slate-700"
                        }`}>
                          <input 
                            type="checkbox" 
                            checked={showSheetBorders} 
                            onChange={(e) => setShowSheetBorders(e.target.checked)}
                            className="rounded accent-blue-500 text-white cursor-pointer w-4 h-4"
                          />
                          <span>Show guide alignment borders (dotted)</span>
                        </label>
                        <label className={`flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                          isDarkMode ? "text-slate-300" : "text-slate-700"
                        }`}>
                          <input 
                            type="checkbox" 
                            checked={showSheetText} 
                            onChange={(e) => setShowSheetText(e.target.checked)}
                            className="rounded accent-blue-500 text-white cursor-pointer w-4 h-4"
                          />
                          <span>Render human-readable value label text</span>
                        </label>
                    </div>

                    <div className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={handlePrintSheet}
                          disabled={isGeneratingPreview || previewCells.length === 0}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-450 text-white py-3 rounded-xl font-bold text-xs cursor-pointer shadow active:scale-95 transition-all text-center"
                        >
                          Print Labels Sheet Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsSheetModalOpen(false)}
                          className={`w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all border text-center ${
                            isDarkMode ? "bg-slate-800 hover:bg-slate-750 text-slate-250 border-slate-700" : "bg-slate-200 hover:bg-slate-250 text-slate-800 border-slate-300"
                          }`}
                        >
                          Close Settings
                        </button>
                    </div>
                </div>

                {/* Right side: Real-time visual layout sheet canvas simulation */}
                <div className={`flex-1 p-4 sm:p-6 flex flex-col items-center justify-between min-h-[350px] ${
                  isDarkMode ? "bg-slate-900/60" : "bg-slate-100"
                }`}>
                    <div className="w-full flex justify-between items-center mb-3">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                           Live Digital Sheet Simulation
                        </span>
                        
                        {totalPages > 1 && (
                          <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={previewPageIdx === 0}
                                onClick={() => setPreviewPageIdx(p => Math.max(0, p - 1))}
                                className={`px-2 py-1 rounded border text-[11px] font-bold ${
                                  isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white border-slate-750" : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
                                } disabled:opacity-40 cursor-pointer`}
                              >
                                ◀ Prev
                              </button>
                              <span className="text-[10px] font-extrabold uppercase">
                                Page {previewPageIdx + 1} of {totalPages}
                              </span>
                              <button
                                type="button"
                                disabled={previewPageIdx >= totalPages - 1}
                                onClick={() => setPreviewPageIdx(p => Math.min(totalPages - 1, p + 1))}
                                className={`px-2 py-1 rounded border text-[11px] font-bold ${
                                  isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-white border-slate-750" : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
                                } disabled:opacity-40 cursor-pointer`}
                              >
                                Next ▶
                              </button>
                          </div>
                        )}
                    </div>

                    {isGeneratingPreview ? (
                      <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12">
                          <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-500 border-t-transparent"></div>
                          <span className="text-xs font-semibold opacity-75">Regenerating sheet layouts...</span>
                      </div>
                    ) : previewCells.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center py-12 text-center text-xs opacity-60">
                        No barcodes generated yet to arrange onto labels.
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center w-full max-w-[430px] p-2 sm:p-4">
                          {/* A4 Proportionate Scaled Box Container Layout aspect-ratio correctly matching standard 210 x 297 */}
                          <div 
                            className="w-full aspect-[219/310] relative shadow-xl rounded-sm transition-all overflow-hidden bg-white text-black border border-slate-350"
                            style={{
                              paddingTop: `${marginTopMm * 1.5}px`,
                              paddingBottom: `${marginTopMm * 1.5}px`,
                              paddingLeft: `${marginLeftMm * 1.5}px`,
                              paddingRight: `${marginLeftMm * 1.5}px`
                            }}
                          >
                              {/* Visual Safe Print Zone boundary overlay */}
                              {showSafePrintZone && (
                                <div className="absolute inset-[6px] border-2 border-dashed border-amber-500/80 pointer-events-none rounded-xs z-20 flex items-start justify-end p-1">
                                  <span className="bg-amber-500/90 text-white text-[6.5px] font-extrabold uppercase tracking-widest px-1 py-0.5 rounded shadow-xs opacity-90 select-none">
                                    🛡️ Safe Print Zone (5mm Hardware Margin)
                                  </span>
                                </div>
                              )}

                              {/* Actual Grid arranged relative to current column templates configs */}
                              <div 
                                className="grid h-full w-full"
                                style={{
                                  gridTemplateColumns: `repeat(${sheetCols}, 1fr)`,
                                  gridAutoRows: "1fr",
                                  columnGap: `${gapHorizontalMm * 0.9}px`,
                                  rowGap: `${gapVerticalMm * 0.9}px`,
                                }}
                              >
                                  {previewCells.slice(previewPageIdx * (sheetCols * sheetRows), (previewPageIdx + 1) * (sheetCols * sheetRows)).map((cell, idx) => {
                                      if (cell.type === "blank") {
                                        return (
                                          <div 
                                            key={`blank-${idx}`}
                                            className={`rounded-sm flex items-center justify-center ${
                                              showSheetBorders ? "border border-dashed border-red-200" : ""
                                            } ${
                                              showSafePrintZone ? "ring-1 ring-dashed ring-amber-400/30" : ""
                                            }`}
                                            style={{ minHeight: "1px" }}
                                          >
                                              <span className="text-[7px] text-red-300 opacity-60 font-semibold uppercase tracking-tighter">Empty</span>
                                          </div>
                                        );
                                      } else {
                                        return (
                                          <div 
                                            key={`item-${idx}`}
                                            className={`rounded-sm p-[1.5px] sm:p-1 flex flex-col items-center justify-center overflow-hidden transition-colors relative ${
                                              showSheetBorders ? "border border-dotted border-slate-300" : ""
                                            } ${
                                              showSafePrintZone ? "ring-1 ring-dashed ring-amber-400/40" : ""
                                            }`}
                                          >
                                              {cell.imgDataUrl ? (
                                                <img 
                                                  id={`cell-img-${idx}`}
                                                  className="max-h-[70%] max-w-full object-contain pointer-events-none select-none shrink-0" 
                                                  src={cell.imgDataUrl} 
                                                  alt="barcode preview cell"
                                                  loading="lazy"
                                                  decoding="async"
                                                  referrerPolicy="no-referrer"
                                                />
                                              ) : (
                                                <span className="text-[6px] text-slate-400 font-bold">Rendering</span>
                                              )}
                                              {showSheetText && cell.data && (
                                                <span className="text-[6px] font-mono leading-none font-black truncate max-w-full text-center mt-[2px] tracking-tighter select-none">
                                                  {cell.data}
                                                </span>
                                              )}
                                              {customLabelTag.trim() && (
                                                <span className="text-[5.5px] font-sans leading-none font-bold truncate max-w-full text-center mt-[1px] text-slate-800 select-none">
                                                  {customLabelTag.trim()}
                                                </span>
                                              )}
                                          </div>
                                        );
                                      }
                                  })}
                              </div>
                          </div>
                      </div>
                    )}

                    <div className="w-full text-center mt-3 flex justify-between items-center">
                        <span className="text-[9px] font-black tracking-widest text-[#94a3b8] uppercase">A4 Page Grid Layout Configuration: 297x210 mm Layout</span>
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">Total Print: {previewCells.filter(c => c.type === "barcode").length} labels ({totalPages} sheet{totalPages > 1 ? "s" : ""})</span>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Sequenced Mobile Sticky 320x50 Ad Bar & Enterprise Cookie Consent (Deferred past critical LCP frame) */}
      {isNonCriticalReady && (
        <React.Suspense fallback={null}>
          <AdsterraMobileStickyBar onNavigateInternal={navigate} />
          <CookieConsentBanner 
            onOpenPrivacy={() => setActiveDropdown("privacy")} 
            onOpenTerms={() => setActiveDropdown("terms")} 
            isDarkMode={isDarkMode}
          />
        </React.Suspense>
      )}

      {/* Dynamic clipboards toasts alerts feedback indicator with responsive positioning & cut option */}
      {toastMessage && (
        <div 
          id="toast" 
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[3000] flex items-center justify-between gap-3 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl text-xs font-bold animate-fade max-w-md ml-auto"
        >
          <span className="flex-1 leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 min-w-[28px] min-h-[28px] rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Floating Clipboard Badge Confirmation (SVG / PNG) */}
      {clipboardBadgeEvent && (
        <React.Suspense fallback={null}>
          <ClipboardCopyBadge
            event={clipboardBadgeEvent}
            onDismiss={() => setClipboardBadgeEvent(null)}
          />
        </React.Suspense>
      )}

      {/* Secret Owner Verification Gate - Strict Single Owner Lock */}
      {isOwnerGateOpen && (
        <div
          className="fixed inset-0 z-[4000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade"
          onClick={() => {
            setIsOwnerGateOpen(false);
            setOwnerGateError("");
          }}
        >
          <div 
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl relative transition-all duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Owner Verification Gate"
          >
            <button
              type="button"
              onClick={() => {
                setIsOwnerGateOpen(false);
                setOwnerGateError("");
              }}
              aria-label="Close Owner Verification Gate"
              className="absolute after:content-[''] after:absolute after:-inset-2 top-3 right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700 cursor-pointer transition-colors shrink-0"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-xl shrink-0">
                🔒
              </div>
              <div>
                <h3 className="text-base font-extrabold tracking-tight">Owner Verification Gate</h3>
                <p className="text-[11px] text-slate-400">Strict Single-Owner Clearance Protocol</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-400 mb-4 leading-relaxed">
              Administrative controls are strictly confidential and verified via environment SHA-256 credentials in memory only.
            </div>

            {ownerGateError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-400 mb-4">
                {ownerGateError}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const lockoutSec = getOwnerLockoutSeconds();
                if (lockoutSec > 0) {
                  const mins = Math.ceil(lockoutSec / 60);
                  setOwnerGateError(`🚨 System Locked: Too many failed password attempts. Access temporarily blocked for ${mins} minute(s) for security.`);
                  return;
                }

                const result = await verifyOwnerCredentials(ownerGateEmail, ownerGatePin);
                if (!result.ok) {
                  if (result.notConfigured) {
                    setOwnerGateError(result.error || "Owner verification hash is not configured in environment variables.");
                    return;
                  }
                  recordOwnerFail();
                  const remaining = 3 - getOwnerFailCount();
                  if (remaining <= 0) {
                    setOwnerGateError("🚨 System Locked: 3 consecutive wrong password attempts. Terminal locked for 15 minutes.");
                  } else {
                    setOwnerGateError(`⛔ Invalid credentials. Access denied. Warning: ${remaining} attempt(s) remaining before 15-minute system lockout.`);
                  }
                  return;
                }

                clearOwnerFails();
                setOwnerGateEmail("");
                setOwnerGatePin("");
                setIsOwnerAuth(true);
                setIsOwnerGateOpen(false);
                setOwnerGateError("");
                showToast("👑 Verified Owner Session Unlocked (In-Memory Only).");

                if (pendingAdminTarget === "fleet") {
                  setIsOwnerDashboardOpen(true);
                } else if (pendingAdminTarget === "seo") {
                  setIsSeoHubOpen(true);
                } else {
                  setIsClaudeAgentsOpen(true);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold mb-1.5 text-slate-300">
                  Owner Email Address
                </label>
                <input
                  type="email"
                  required
                  autoComplete="off"
                  value={ownerGateEmail}
                  onChange={(e) => {
                    setOwnerGateEmail(e.target.value);
                    setOwnerGateError("");
                  }}
                  placeholder="admin@domain.com"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none font-mono ${
                    isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-300">
                    Security Passkey / PIN
                  </label>
                </div>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  spellCheck={false}
                  value={ownerGatePin}
                  onChange={(e) => {
                    setOwnerGatePin(e.target.value);
                    setOwnerGateError("");
                  }}
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none font-mono ${
                    isDarkMode ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600"
                  }`}
                />
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-blue-600/20 active:scale-95 min-h-[44px]"
                >
                  Verify & Unlock Fleet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOwnerGateOpen(false);
                    setOwnerGateError("");
                  }}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer min-h-[44px] ${
                    isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-750" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lazy-Loaded Modals & Owner Tooling */}
      <React.Suspense fallback={null}>
        {/* Single Owner Command Center Modal */}
        {isOwnerDashboardOpen && checkIsOwnerAuthenticated() && (
          <OwnerDashboard
            isDarkMode={isDarkMode}
            onClose={() => setIsOwnerDashboardOpen(false)}
            showToast={showToast}
            onOpenSeoHub={() => setIsSeoHubOpen(true)}
            onOpenClaudeAgents={() => setIsClaudeAgentsOpen(true)}
          />
        )}

        {/* 50 Claude Agents & Million Traffic Engine Suite (Owner Only) */}
        {isClaudeAgentsOpen && checkIsOwnerAuthenticated() && (
          <ClaudeAgentsSuite
            isDarkMode={isDarkMode}
            onClose={() => setIsClaudeAgentsOpen(false)}
            showToast={showToast}
            realSearchCount={realSearchCount}
            setRealSearchCount={setRealSearchCount}
            onOpenSeoHub={() => setIsSeoHubOpen(true)}
            onOpenOwnerDashboard={() => setIsOwnerDashboardOpen(true)}
          />
        )}

        {/* 2026 SEO Growth Hub & Million Traffic Engine (Owner Only) */}
        {isSeoHubOpen && checkIsOwnerAuthenticated() && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto max-w-[100vw] overflow-x-clip box-border"
            onClick={() => setIsSeoHubOpen(false)}
          >
            <div
              className="w-full max-w-5xl my-auto animate-scale-up max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <SeoGrowthHub2026
                isDarkMode={isDarkMode}
                onClose={() => setIsSeoHubOpen(false)}
                showToast={showToast}
                realSearchCount={realSearchCount}
                setRealSearchCount={setRealSearchCount}
                onOpenClaudeAgents={() => setIsClaudeAgentsOpen(true)}
                onOpenOwnerDashboard={() => setIsOwnerDashboardOpen(true)}
              />
            </div>
          </div>
        )}

        {/* Print Preview Modal */}

        {/* Canvas-based A4 Print Preview Sheet Grid Modal */}
        {isPrintPreviewOpen && (
          <PrintPreviewModal
            isOpen={isPrintPreviewOpen}
            onClose={() => setIsPrintPreviewOpen(false)}
            isDarkMode={isDarkMode}
            barcodeCanvas={currentType === "QR" ? qrCanvasRef.current : barcodeCanvasRef.current}
            currentType={currentType}
            userInput={userInput}
            displayValue={displayValue}
            foregroundColor={foregroundColor}
            backgroundColor={backgroundColor}
            customLabelTag={customLabelTag}
            retailSticker={retailSticker}
            showToast={showToast}
          />
        )}

        {/* Viral Referral Program & VIP Rewards Modal */}
        <ReferralModal
          isOpen={isReferralModalOpen}
          onClose={() => setIsReferralModalOpen(false)}
          isDarkMode={isDarkMode}
          showToast={showToast}
          referralState={referralState}
          onUpdateReferralState={updateReferralState}
        />

        {/* Studio Quick-Action Command Palette Modal (Ctrl+K) */}
        <StudioCommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          isDarkMode={isDarkMode}
          onNavigate={(path) => navigate(path)}
          onOpenDrawer={(drawerId) => {
            navigate(`/?drawer=${drawerId}`);
          }}
          onOpenPrinterBridge={() => setIsPrinterBridgeOpen(true)}
          showToast={showToast}
        />

        {/* Direct Web-Socket Thermal Printer Bridge Modal */}
        <ThermalPrinterBridgeModal
          isOpen={isPrinterBridgeOpen}
          onClose={() => setIsPrinterBridgeOpen(false)}
          isDarkMode={isDarkMode}
          rawCommandText={`^XA\n^PW400\n^LL200\n^FO20,20^A0N,24,24^FD${userInput || "SKU-1001"}^FS\n^FO20,55^BY2,2,80^BCN,80,Y,N,N^FD${userInput || "SKU-1001"}^FS\n^XZ`}
          showToast={showToast}
        />
      </React.Suspense>

    </div>
  );
}
