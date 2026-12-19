// ============================================================================
// PROGRAMMATIC B2B USE-CASE SEO HUB
// ============================================================================
// Features:
// 1. Programmatic problem-specific B2B/logistics SEO pages with visible FAQ
//    sections synchronized 1:1 with SoftwareApplication + FAQPage JSON-LD.
// 2. Zero fake reviews/stats, authentic Sukanta Singha attribution, 360px+ safe.
// ============================================================================

import React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "../lib/siteConfig";

interface MultilingualSeoHubProps {
  currentPath: string;
  isDarkMode: boolean;
  onNavigate: (path: string) => void;
  onLaunchWithPreset: (targetPath: string, formatType?: string, sampleData?: string) => void;
}

interface UseCasePageData {
  badge: string;
  title: string;
  subtitle: string;
  targetPath: string;
  recommendedType: string;
  sampleData: string;
  ctaLabel: string;
  specs: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const PROGRAMMATIC_USE_CASES: Record<string, UseCasePageData> = {
  "/courier-logistics-barcode-labels": {
    badge: "Logistics & Courier Engineering Solution",
    title: "Courier & Freight Tracking Barcode Label Generator",
    subtitle: "Create high-contrast ISO/IEC 15417 Code 128 and Interleaved 2 of 5 (ITF-14) airbill and shipping carton labels calibrated for 203/300 DPI thermal printers.",
    targetPath: "/code128-generator",
    recommendedType: "CODE128",
    sampleData: "AWB-2026-994821",
    ctaLabel: "Open Courier Label Studio",
    specs: [
      "High-density Code 128 Subset B/C encoding for alphanumeric airwaybill (AWB) tracking numbers.",
      "Calibrated Quiet Zone padding and 0°/90°/180°/270° label rotation for Zebra/TSC thermal printers.",
      "Bulk sequence generator (Start-to-End) for parcel manifests with instant ZIP or A4 sheet export."
    ],
    faqs: [
      {
        question: "Which barcode symbology is best for courier tracking labels?",
        answer: "Code 128 is the global courier standard because it encodes alphanumeric airwaybill numbers compactly with mandatory Modulo-103 check digits."
      },
      {
        question: "What DPI should I select for thermal shipping labels?",
        answer: "Use 203 DPI or 300 DPI thermal calibration with at least 10x quiet-zone margin so hand-held and conveyor laser scanners read reliably."
      }
    ]
  },
  "/warehouse-inventory-audit-scanner": {
    badge: "Warehouse Operations & Offline Audit",
    title: "Warehouse Inventory Audit & Scanner-to-Excel Tool",
    subtitle: "Scan shelf bins, pallet labels, and retail SKUs continuously using your smartphone or webcam and export clean IST-timestamped CSV inventory sheets 100% offline.",
    targetPath: "/barcode-scanner",
    recommendedType: "CODE128",
    sampleData: "BIN-A4-SHELF-09",
    ctaLabel: "Launch Camera Audit Scanner",
    specs: [
      "Continuous camera decoding across 1D barcodes and 2D QR/DataMatrix with quantity tallying.",
      "Works 100% offline inside metal warehouses via PWA service worker cache and localStorage.",
      "Direct formula-safe CSV/Excel spreadsheet download with timestamps and bin location notes."
    ],
    faqs: [
      {
        question: "Can warehouse staff export scanned barcodes to Excel without installing an app?",
        answer: "Yes. Open the Camera Barcode Scanner on any phone browser, log scans continuously, and click Export CSV/Excel with zero third-party subscriptions."
      },
      {
        question: "Does the scanner work if warehouse Wi-Fi drops?",
        answer: "Yes. Barcoder Pro caches its UI and logs audit scans in browser localStorage for uninterrupted offline counting."
      }
    ]
  },
  "/amazon-fba-fnsku-label-maker": {
    badge: "E-Commerce Fulfillment Compliance",
    title: "Amazon FBA FNSKU & Code 128 Product Label Generator",
    subtitle: "Generate sharp ISO/IEC 15417 Code 128 FNSKU labels (X00... / B00...) and multi-column A4 self-adhesive sticker sheets ready for fulfillment center intake.",
    targetPath: "/code128-generator",
    recommendedType: "CODE128",
    sampleData: "X001ABCDEF",
    ctaLabel: "Generate FNSKU Barcode",
    specs: [
      "Supports standard 10-character alphanumeric FNSKU strings and merchant SKU identifiers.",
      "Preset A4 sticker grids (24-up, 30-up, 40-up, 65-up) plus 300 DPI vector SVG & PDF output.",
      "Real-time ISO pre-export validator confirms human-readable text and quiet-zone compliance."
    ],
    faqs: [
      {
        question: "What barcode type does Amazon FBA require for FNSKU labels?",
        answer: "Amazon FBA requires Code 128 (ISO/IEC 15417) printed with black bars on a pure white non-reflective background including human-readable text."
      },
      {
        question: "Can I print 30 or 65 FNSKU labels onto one A4 sheet?",
        answer: "Yes. Use the A4 Label Sticker Sheets layout mode or Bulk Batch Creator to print multi-column sheets at 100% Actual Size."
      }
    ]
  },
  "/gs1-supply-chain-labels": {
    badge: "GS1-128 & Pharma UDI Traceability",
    title: "GS1-128 Supply Chain, SSCC Pallet & Expiry Label Builder",
    subtitle: "Build FNC1-compliant Application Identifier labels combining (01) GTIN-14, (10) Batch/Lot, (17) Expiry Date, and (21) Serial Number with live Modulo-10 verification.",
    targetPath: "/gs1-barcode-generator",
    recommendedType: "GS1_128",
    sampleData: "(01)00012345678905(10)LOT2026A(17)271231(21)SN000101",
    ctaLabel: "Open GS1-128 AI Builder",
    specs: [
      "Interactive Application Identifier builder for (01) GTIN-14, (10) Lot, (17) YYMMDD Expiry, (21) Serial, and (00) SSCC-18.",
      "Automated GS1 Modulo-10 check-digit calculator prevents rejected retail distribution pallets.",
      "Rendered client-side via bwip-js gs1-128 FNC1 encoder with lossless vector & PNG download."
    ],
    faqs: [
      {
        question: "How are Expiry Dates formatted inside GS1-128 barcodes?",
        answer: "AI (17) always uses a 6-digit YYMMDD structure (for example, 271231 for December 31, 2027). Our GS1 Builder converts calendar dates automatically."
      },
      {
        question: "Does the GS1-128 builder verify GTIN-14 and SSCC-18 check digits?",
        answer: "Yes. Built-in Modulo-10 verification highlights mismatches and fixes the final check digit with a single click."
      }
    ]
  },
  "/retail-mrp-sticker-generator": {
    badge: "Retail Packaging & MRP Label Suite",
    title: "Free Retail MRP, Product Title & Expiry Barcode Sticker Generator",
    subtitle: "Design commercial retail barcode stickers featuring Store Name, Product Title, MRP (INR ₹, USD $, EUR €, GBP £), Incl. of all taxes note, Batch/Lot, MFG & Expiry dates with zero server uploads.",
    targetPath: "/ean13-generator?type=EAN13&data=8901234567890&stk=1&tpl=classic_mrp&cur=INR&mrp=199&st=FRESH+MART+INDIA&pt=Organic+Assam+Tea+250g&lot=B-2026-04&mfg=12%2F2026&exp=12%2F2027&wt=Net+Wt%3A+250g",
    recommendedType: "EAN13",
    sampleData: "8901234567890",
    ctaLabel: "Open Retail MRP Sticker Builder",
    specs: [
      "Three ready-to-print retail templates: Classic MRP Tag, Pharmacy Expiry Label, and Compact Kirana Sticker.",
      "Crisp 300 DPI PNG, infinite-resolution True Vector SVG, single label PDF, A4 sticker sheets (24-up, 30-up, 40-up, 10-up), and multi-page Bulk A4 PDF booklets.",
      "One-click Zebra ZPL II and TSC TSPL thermal printer command export for 50x30 mm sticker rolls.",
      "Save recurring retail stickers inside your local AES-256 Vault or share pre-filled MRP sticker links."
    ],
    faqs: [
      {
        question: "Can I print the Indian Rupee symbol (₹) and Incl. of all taxes on barcode stickers?",
        answer: "Yes. The Retail Sticker Builder renders true Unicode ₹, $, €, and £ currency symbols across PNG, Vector SVG, single PDF, and A4 sticker sheet exports."
      },
      {
        question: "Which sticker layout is best for Kirana stores, supermarkets, and pharmacies?",
        answer: "Use Classic MRP Tag (24-up A4) for packaged consumer goods, Pharmacy Expiry Label for high-contrast Batch/MFG/EXP medical cartons, and Compact Kirana Sticker for 30-up/40-up small shelf tags."
      },
      {
        question: "Are my retail product prices and batch numbers uploaded to any server?",
        answer: "No. Every barcode, sticker canvas, SVG, PDF sheet, and thermal script renders 100% locally inside your browser memory."
      }
    ]
  },
  "/upi-qr-standee-generator": {
    badge: "Merchant Counter Payment Suite",
    title: "Free Printable UPI Payment QR Standee Generator (A5, A4 & Foldable Tent PDF)",
    subtitle: "Build crisp counter payment standees for BHIM, Google Pay, PhonePe, and Paytm with your store name, UPI ID (VPA), optional fixed amount, brand themes, and 100% private local PDF/PNG/SVG export.",
    targetPath: "/?drawer=standee&tpl=upi_counter",
    recommendedType: "QR",
    sampleData: "upi://pay?pa=merchant@upi&pn=Your+Store&cu=INR",
    ctaLabel: "Open UPI QR Standee Builder",
    specs: [
      "Standards-compliant upi://pay QR payloads with High (H) error correction for reliable scanning on laminated acrylic standees.",
      "Export print-ready A5 counter cards (148 x 210 mm), A4 wall posters (210 x 297 mm), or two-sided foldable A4 table tent PDFs.",
      "Choose from Royal Blue, Emerald Pay, Warm Saffron, and ink-saving Classic Ink themes with optional dashed scissor cut border.",
      "Auto-saves active drafts and named shop standees locally in your browser so returning owners never re-type UPI details."
    ],
    faqs: [
      {
        question: "Does this UPI QR standee work with Google Pay, PhonePe, Paytm, and BHIM?",
        answer: "Yes. Every standee encodes the official NPCI upi://pay deep-link specification supported by all major Indian UPI payment apps."
      },
      {
        question: "Can I print a two-sided table tent standee on regular A4 paper?",
        answer: "Yes. Select A4 Table Tent to download a portrait A4 PDF with the top half rotated 180 degrees and a dashed center fold line."
      },
      {
        question: "Is my UPI ID or store payment amount sent to any external server?",
        answer: "No. All QR generation, canvas rendering, and PDF/PNG/SVG exports run strictly inside your browser with zero uploads."
      }
    ]
  },
  "/wifi-qr-card-generator": {
    badge: "Hospitality & Guest Access Suite",
    title: "Free Printable Guest Wi-Fi QR Card Generator (WPA/WPA2/WPA3 & Open Networks)",
    subtitle: "Create stylish Guest Wi-Fi QR cards and foldable table tents for cafés, restaurants, hotels, clinics, and offices so visitors connect instantly using their smartphone camera.",
    targetPath: "/?drawer=standee&tpl=wifi_guest",
    recommendedType: "QR",
    sampleData: "WIFI:T:WPA;S:Guest_WiFi;P:Welcome@2026;;",
    ctaLabel: "Open Guest Wi-Fi QR Builder",
    specs: [
      "Encodes standard WIFI:T:WPA|WEP|nopass;S:...;P:...;; payloads compatible with iOS Camera and Android built-in QR scanners.",
      "Properly escapes special characters inside network SSIDs and passwords to prevent scan failures.",
      "Displays both the scannable QR code and a clean readable SSID + Password box for laptops and manual entry.",
      "Save multiple café, lobby, or office Wi-Fi cards locally and export in A5 Standee, A4 Poster, A4 Foldable Tent PDF, PNG, or Vector SVG."
    ],
    faqs: [
      {
        question: "Will iPhone and Android cameras auto-join Wi-Fi from this QR card?",
        answer: "Yes. Modern iOS and Android cameras recognize the WIFI QR standard and prompt guests to join your network in one tap."
      },
      {
        question: "Can I create a Wi-Fi card for an open guest hotspot without a password?",
        answer: "Yes. Select Open (No Password) under Security to generate a password-free WIFI:T:nopass payload and clean Open Network label."
      },
      {
        question: "Is my Wi-Fi password uploaded anywhere when generating the card?",
        answer: "Never. Wi-Fi credentials stay strictly inside your browser memory and optional local storage presets."
      }
    ]
  },
  "/csv-mrp-barcode-label-generator": {
    badge: "Bulk Retail & Pharmacy Automation",
    title: "Free CSV to Unique MRP Barcode Sticker A4 PDF Booklet Generator",
    subtitle: "Upload a CSV file or paste product rows to generate multi-page A4 PDF sticker booklets where every label prints its own unique barcode, product title, MRP, net weight, batch, MFG, EXP date, and copy count.",
    targetPath: "/?drawer=csv-mrp",
    recommendedType: "EAN13",
    sampleData: "8901058852417",
    ctaLabel: "Open CSV MRP Sticker Builder",
    specs: [
      "Client-side CSV parser with automatic column detection for barcode/SKU, product title, MRP, net weight, batch/lot, MFG, EXP, and copies.",
      "Supports Auto-Detect format switching across EAN-13, UPC-A, EAN-8, Code 128, and QR codes with safe fallback to Code 128.",
      "Renders per-row unique stickers across 24-up, 30-up, 40-up, and 10-up A4 sticker sheets with Classic MRP, Pharmacy Expiry, and Compact Kirana templates.",
      "Includes downloadable sample CSV template, live Row-1 preview, local template saving, and fast cached PDF rendering up to 400 stickers."
    ],
    faqs: [
      {
        question: "Can I print different quantities of each product in one A4 PDF?",
        answer: "Yes. Include a copies or qty column in your CSV to repeat each unique product sticker automatically without manual duplication."
      },
      {
        question: "What happens if one row has an invalid EAN-13 check digit?",
        answer: "The exporter safely falls back to Code 128 for that row so your entire bulk PDF booklet completes without crashing."
      },
      {
        question: "Does uploading my product inventory CSV transmit prices to a server?",
        answer: "No. CSV parsing, barcode rendering, and multi-page A4 PDF generation execute 100% locally inside your browser."
      }
    ]
  },
  "/thermal-roll-barcode-label-pdf": {
    badge: "Exact-Size Thermal Roll Printing",
    title: "Free Thermal Roll Barcode Label PDF Generator (50x25, 40x30, Custom mm/in)",
    subtitle: "Export razor-sharp, exact-page-size thermal roll PDFs, 300 DPI PNGs, and ZPL II / TSPL printer commands for Zebra, TSC, Xprinter, Rongta, and DYMO label printers — with 1 to 4 labels across.",
    targetPath: "/?drawer=thermal-roll",
    recommendedType: "CODE128",
    sampleData: "SKU-50X25-1001",
    ctaLabel: "Open Thermal Roll Builder",
    specs: [
      "Presets for 50x25mm (2x1 in), 38x25mm, 40x30mm, 50x38mm, 75x50mm (3x2 in), 100x50mm (4x2 in), 100x150mm (4x6 in), plus custom mm or inch sizes.",
      "Multi-column roll support (1-up to 4-up) with adjustable column gap, row gap, margins, and 1 to 200 copies per PDF export.",
      "Optional top product title, bottom MRP/price line, 90-degree rotation, cut guides, and live true-scale strip preview.",
      "Exports exact-size PDF, 300 DPI PNG, and brand-ready ZPL II / TSPL snippets locally with zero server uploads."
    ],
    faqs: [
      {
        question: "Why should I use exact-size thermal roll PDF instead of A4 PDF?",
        answer: "Thermal printers feed continuous rolls like 50x25mm or 40x30mm. Exporting exact-size PDFs prevents browser scaling shrinkage and misaligned gaps."
      },
      {
        question: "Can I print two barcodes side-by-side on a dual-column roll?",
        answer: "Yes. Select 2 Up (Dual Roll) and set your column gap in millimeters; Barcoder Pro computes the total roll width automatically."
      },
      {
        question: "Which thermal printer brands are supported?",
        answer: "Exact-size PDFs and 300 DPI PNGs work with any printer driver, plus ZPL II and TSPL snippets for Zebra, TSC, Xprinter, Rongta, TVS LP, and DYMO."
      }
    ]
  },
  "/4x6-shipping-label-generator": {
    badge: "E-Commerce & Courier Dispatch",
    title: "Free 4x6 Shipping & Courier Label Builder (100x150mm PDF, PNG & ZPL II)",
    subtitle: "Design clean, carrier-ready 4x6 inch (100x150mm) parcel shipping labels featuring COD/Prepaid badges, From/To addresses, Order ID, weight, dimensions, fragile badge, and crisp Code 128 AWB tracking barcodes.",
    targetPath: "/?drawer=shipping",
    recommendedType: "CODE128",
    sampleData: "AWB202698765432",
    ctaLabel: "Open 4x6 Shipping Builder",
    specs: [
      "Standard 100x150mm (4x6 in) thermal PDF output scaled accurately for courier printers and dispatch desks.",
      "Dedicated COD/Prepaid badge, COD amount, courier name, Order ID, weight, dimensions, fragile mark, and auto-saved sender address.",
      "Renders scannable Code 128 AWB tracking barcodes with 1-click sync back to the main studio contrast checker.",
      "Exports 800x1200 PNG and 203 DPI Zebra ZPL II code completely inside your browser for full privacy."
    ],
    faqs: [
      {
        question: "Are customer addresses uploaded to a cloud database?",
        answer: "No. Sender and recipient addresses stay strictly inside your browser memory, with optional local storage saving for your return address."
      },
      {
        question: "Can I print COD and Prepaid courier labels separately?",
        answer: "Yes. Toggle between COD (with collection amount) and Prepaid badges instantly to simplify courier pickup sorting."
      },
      {
        question: "Does the 4x6 shipping label export Zebra ZPL II commands?",
        answer: "Yes. Copy the 203 DPI ZPL II snippet in one click for Zebra ZD/GK and compatible thermal label printers."
      }
    ]
  },
  "/barcode-scan-verifier": {
    badge: "Pre-Print Quality Verification",
    title: "Free Online Barcode Scan Verifier & 650nm Red-Laser Decode Test",
    subtitle: "Catch unreadable labels before printing a full roll. Run multi-pass optical decode verification, check left and right quiet-zone margins in pixels, validate GS1 check digits, and simulate thermal ink bleed right inside your browser.",
    targetPath: "/?drawer=verify",
    recommendedType: "EAN13",
    sampleData: "8901058852417",
    ctaLabel: "Open Scan Verifier Tool",
    specs: [
      "Multi-pass optical verification tests Standard Decode, 650nm Red-Laser reflectance, Thermal Ink Bleed simulation, and Minimal Quiet-Zone stress checks.",
      "Measures real left/right quiet-zone pixel margins and rendered contrast directly on your generated canvas with zero uploads.",
      "Validates GS1 Modulo-10 check digits across EAN-13, EAN-8, UPC-A, ITF-14, and ISBN-13 symbologies.",
      "Lets you upload camera photos of physically printed stickers to verify scannability and reload codes into the studio."
    ],
    faqs: [
      {
        question: "Why can a red barcode scan on my phone screen yet fail at a billing counter?",
        answer: "Retail handheld laser scanners use 630–660 nm red light. Red, orange, or yellow bars reflect red light like white paper, resulting in near-zero contrast."
      },
      {
        question: "What quiet-zone margin does a linear retail barcode require?",
        answer: "GS1 standards require clean white space on both sides of the bars (at least 10x the narrowest bar width) for reliable start/stop detection."
      },
      {
        question: "Can I test a photo of an already printed label sticker?",
        answer: "Yes. Inside the Scan Verify tab, upload a label photo to decode the printed symbol locally and verify exact payload matching."
      }
    ]
  },
  "/jewelry-apparel-pharmacy-barcode-tags": {
    badge: "Specialty Mini Label Presets",
    title: "Jewelry Flag Tag, Apparel Hang Tag & Pharmacy Vial Label Maker",
    subtitle: "Print precision mini barcode labels tailored for jewelry showrooms, clothing boutiques, and medical dispensaries. Generate 55x12mm butterfly jewelry tags (54-up A4), 40x70mm punched apparel hang tags (12-up A4), and 38x25mm Rx pharmacy vial labels (36-up A4) with exact thermal roll PDFs and shareable team preset links.",
    targetPath: "/?drawer=mini-tags",
    recommendedType: "CODE128",
    sampleData: "GOLD-22K-425",
    ctaLabel: "Open Mini Tags Studio",
    specs: [
      "55 x 12 mm Jewelry Flag Tag layout with center fold line guide, 916 purity/karat badge, net weight, HUID Hallmark code, and Code 128 SKU bar.",
      "40 x 70 mm Boutique Apparel Hang Tag with optional punch-hole guide, size badge, fabric/care metadata, bold MRP, and retail barcode.",
      "38 x 25 mm Pharmacy Vial & Blister Label with an Rx header bar, dosage schedule, batch number, expiry date, MRP, and dispensary barcode.",
      "Supports A4 multi-up sticker PDF sheets, exact thermal roll PDFs, 300 DPI PNG export, and 1-click shareable team preset links."
    ],
    faqs: [
      {
        question: "How many 55x12mm jewelry flag tags fit on a single A4 sheet?",
        answer: "The A4 jewelry sheet preset arranges 3 columns by 18 rows for 54 butterfly flag tags per page, complete with cut borders and center fold guides."
      },
      {
        question: "Can I print these mini labels on a direct thermal roll printer?",
        answer: "Yes. Click the Thermal PDF export button inside the Mini Tags tab to generate a multi-page PDF sized to exact 55x12mm, 40x70mm, or 38x25mm label roll dimensions."
      },
      {
        question: "Can store managers share a pre-configured mini tag template with billing staff?",
        answer: "Yes. Use the Share Preset Link button in Mini Tags or Step 1 to copy a URL containing your barcode symbology, payload, and tag fields for instant team reuse."
      }
    ]
  },
  "/csv-thermal-roll-mini-tag-batch-generator": {
    badge: "Batch CSV Thermal & Specialty Tags",
    title: "CSV to Thermal Roll PDF & Jewelry / Apparel / Pharmacy Batch Maker",
    subtitle: "Turn any inventory spreadsheet CSV into hundreds of scan-ready barcodes across 50x25mm or 40x30mm thermal roll PDFs (1-up or 2-up), 55x12mm jewelry flag tags, 40x70mm apparel hang tags, and 38x25mm pharmacy vial labels—with one-click Shop Brand Kit auto-fill.",
    targetPath: "/?drawer=csv-thermal",
    recommendedType: "CODE128",
    sampleData: "GOLD-916-425",
    ctaLabel: "Open CSV Thermal & Mini Batch",
    specs: [
      "RFC-4180 CSV parser auto-maps barcode, product title, MRP/price, purity/size/dosage, batch/weight, EXP/HUID/care, and per-row copy quantities.",
      "Exports exact-size 203 DPI thermal roll PDFs (50x25mm, 38x25mm, 40x30mm, 50x38mm, 75x50mm, 100x50mm) with 1-across or 2-across twin roll rows.",
      "Batch-prints CSV rows directly into Specialty Mini Tags (Jewelry Flag Tag 54-up, Apparel Hang Tag 12-up, Pharmacy Vial 36-up) on A4 sheets or exact roll PDFs.",
      "Integrates with Saved Shop Brand Kit so your store name, currency prefix, tax line, and default thermal preset auto-fill every batch run."
    ],
    faqs: [
      {
        question: "Can I print different copy counts for each product in one CSV batch?",
        answer: "Yes. Include a copies or qty column in your CSV so Barcoder Pro expands each unique barcode and metadata row by its exact print count up to 400 labels per batch."
      },
      {
        question: "Does the CSV batch generator support 2-across twin thermal label rolls?",
        answer: "Yes. Switch Labels Across Roll to 2-Across in Thermal Roll mode to output double-width roll pages formatted cleanly for 50x25mm, 38x25mm, and 40x30mm twin rolls."
      },
      {
        question: "How does Saved Shop Brand Kit speed up repeat CSV label runs?",
        answer: "Save your Shop Name, currency prefix, default thermal size, and mini tag style once in the Shop Brand Kit bar to auto-fill all studio label builders immediately."
      }
    ]
  }
};

export function isMultilingualOrUseCasePath(path: string): boolean {
  const clean = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return Boolean(PROGRAMMATIC_USE_CASES[clean]);
}

export const MultilingualSeoHub: React.FC<MultilingualSeoHubProps> = ({
  currentPath,
  isDarkMode,
  onNavigate,
  onLaunchWithPreset,
}) => {
  const cleanPath = currentPath.length > 1 && currentPath.endsWith("/") ? currentPath.slice(0, -1) : currentPath;
  const useCase = PROGRAMMATIC_USE_CASES[cleanPath];

  const cardClass = `rounded-2xl border p-4 sm:p-6 min-w-0 max-w-full ${
    isDarkMode ? "bg-slate-900/70 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
  }`;

  if (!useCase) return null;

  return (
    <article className="w-full max-w-5xl mx-auto min-w-0 space-y-6 animate-fade">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-300 text-slate-700"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Main Studio</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
          <ShieldCheck className="w-4 h-4" />
          <span>Authored by {SITE_CONFIG.grievanceName}</span>
        </span>
      </div>

      <header className={cardClass}>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">
          <Layers className="w-4 h-4 shrink-0" />
          <span>{useCase.badge}</span>
        </div>
        <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          {useCase.title}
        </h1>
        <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
          {useCase.subtitle}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onLaunchWithPreset(useCase.targetPath, useCase.recommendedType, useCase.sampleData)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <span>{useCase.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/bulk-barcode-generator")}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
            }`}
          >
            Open Bulk Batch Creator
          </button>
        </div>
      </header>

      <section className={cardClass} aria-label="Technical Specifications">
        <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          Engineering Specifications
        </h2>
        <ul className="space-y-2.5 text-xs sm:text-sm">
          {useCase.specs.map((spec) => (
            <li key={spec} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={cardClass} aria-label="Frequently Asked Questions">
        <h2 className={`text-sm font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          Technical FAQ
        </h2>
        <div className="space-y-3">
          {useCase.faqs.map((faq) => (
            <div key={faq.question} className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <h3 className="text-xs sm:text-sm font-bold">{faq.question}</h3>
              <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
};
