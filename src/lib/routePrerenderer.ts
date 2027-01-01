import { FAQ_PAGE_ITEMS, ROUTE_SEO_MAP, type RouteMetadata } from "./routeSeoData.ts";
import { SYMBOLOGY_SEO_SPECS, type SymbologySeoSpec } from "./symbologySeoSpecs.ts";
import { INDIAN_LANG_LIST, INDIAN_LANG_PAGES, type IndianLangPageData } from "./indianLangSeoData.ts";

interface BlogSummarySpec {
  title: string;
  tag: string;
  readTime: string;
  tldr: string;
  keyPoints: string[];
  recommendedToolPath: string;
  recommendedToolLabel: string;
}

interface UseCaseSummarySpec {
  badge: string;
  title: string;
  subtitle: string;
  targetPath: string;
  ctaLabel: string;
  specs: string[];
  faqs: Array<{ question: string; answer: string }>;
}

interface StaticRouteSpec {
  heading: string;
  tldr: string;
  bullets: string[];
  faqs?: Array<{ question: string; answer: string }>;
  links: Array<{ label: string; href: string }>;
}

const USE_CASE_SPECS: Record<string, UseCaseSummarySpec> = {
  "/courier-logistics-barcode-labels": {
    badge: "Logistics & Courier Engineering Solution",
    title: "Courier & Freight Tracking Barcode Label Generator",
    subtitle:
      "Create high-contrast ISO/IEC 15417 Code 128 and Interleaved 2 of 5 (ITF-14) airbill and shipping carton labels calibrated for 203/300 DPI thermal printers.",
    targetPath: "/code128-generator",
    ctaLabel: "Open Courier Label Studio",
    specs: [
      "High-density Code 128 Subset B/C encoding for alphanumeric airwaybill (AWB) tracking numbers.",
      "Calibrated Quiet Zone padding and 0/90/180/270 degree label rotation for Zebra/TSC thermal printers.",
      "Bulk sequence generator (Start-to-End) for parcel manifests with instant ZIP or multi-page A4 PDF booklet export.",
    ],
    faqs: [
      {
        question: "Which barcode symbology is best for courier tracking labels?",
        answer:
          "Code 128 is the global courier standard because it encodes alphanumeric airwaybill numbers compactly with mandatory Modulo-103 check digits.",
      },
      {
        question: "What DPI should I select for thermal shipping labels?",
        answer:
          "Use 203 DPI or 300 DPI thermal calibration with at least 10x quiet-zone margin so hand-held and conveyor laser scanners read reliably.",
      },
    ],
  },
  "/warehouse-inventory-audit-scanner": {
    badge: "Warehouse Operations & Offline Audit",
    title: "Warehouse Inventory Audit & Scanner-to-Excel Tool",
    subtitle:
      "Scan shelf bins, pallet labels, and retail SKUs continuously using your smartphone or webcam and export clean IST-timestamped CSV inventory sheets 100% offline.",
    targetPath: "/barcode-scanner",
    ctaLabel: "Launch Camera Audit Scanner",
    specs: [
      "Continuous camera decoding across 1D barcodes and 2D QR/DataMatrix with quantity tallying.",
      "Works 100% offline inside metal warehouses via PWA service worker cache and localStorage.",
      "Direct formula-safe CSV/Excel spreadsheet download with timestamps and bin location notes.",
    ],
    faqs: [
      {
        question: "Can warehouse staff export scanned barcodes to Excel without installing an app?",
        answer:
          "Yes. Open the Camera Barcode Scanner on any phone browser, log scans continuously, and click Export CSV/Excel with zero third-party subscriptions.",
      },
      {
        question: "Does the scanner work if warehouse Wi-Fi drops?",
        answer:
          "Yes. Barcoder Pro caches its UI and logs audit scans in browser localStorage for uninterrupted offline counting.",
      },
    ],
  },
  "/amazon-fba-fnsku-label-maker": {
    badge: "E-Commerce Fulfillment Compliance",
    title: "Amazon FBA FNSKU & Code 128 Product Label Generator",
    subtitle:
      "Generate sharp ISO/IEC 15417 Code 128 FNSKU labels (X00... / B00...) and multi-column A4 self-adhesive sticker sheets ready for fulfillment center intake.",
    targetPath: "/code128-generator",
    ctaLabel: "Generate FNSKU Barcode",
    specs: [
      "Supports standard 10-character alphanumeric FNSKU strings and merchant SKU identifiers.",
      "Preset A4 sticker grids (24-up, 30-up, 40-up, 10-up) plus 300 DPI vector SVG, ZPL/TSPL, and PDF output.",
      "Real-time ISO pre-export validator confirms human-readable text and quiet-zone compliance.",
    ],
    faqs: [
      {
        question: "What barcode type does Amazon FBA require for FNSKU labels?",
        answer:
          "Amazon FBA requires Code 128 (ISO/IEC 15417) printed with black bars on a pure white non-reflective background including human-readable text.",
      },
      {
        question: "Can I print 30 or 40 FNSKU labels onto one A4 sheet?",
        answer:
          "Yes. Use the A4 Label Sticker Sheets layout mode or Bulk Batch Creator to print multi-page A4 sticker booklets at 100% Actual Size.",
      },
    ],
  },
  "/gs1-supply-chain-labels": {
    badge: "GS1-128 & Pharma UDI Traceability",
    title: "GS1-128 Supply Chain, SSCC Pallet & Expiry Label Builder",
    subtitle:
      "Build FNC1-compliant Application Identifier labels combining (01) GTIN-14, (10) Batch/Lot, (17) Expiry Date, and (21) Serial Number with live Modulo-10 verification.",
    targetPath: "/gs1-barcode-generator",
    ctaLabel: "Open GS1-128 AI Builder",
    specs: [
      "Interactive Application Identifier builder for (01) GTIN-14, (10) Lot, (17) YYMMDD Expiry, (21) Serial, and (00) SSCC-18.",
      "Automated GS1 Modulo-10 check-digit calculator prevents rejected retail distribution pallets.",
      "Rendered client-side via bwip-js gs1-128 FNC1 encoder with lossless vector SVG & ZPL/TSPL output.",
    ],
    faqs: [
      {
        question: "How are Expiry Dates formatted inside GS1-128 barcodes?",
        answer:
          "AI (17) always uses a 6-digit YYMMDD structure (for example, 271231 for December 31, 2027). Our GS1 Builder converts calendar dates automatically.",
      },
      {
        question: "Does the GS1-128 builder verify GTIN-14 and SSCC-18 check digits?",
        answer:
          "Yes. Built-in Modulo-10 verification highlights mismatches and fixes the final check digit with a single click.",
      },
    ],
  },
  "/retail-mrp-sticker-generator": {
    badge: "Retail Packaging & MRP Label Suite",
    title: "Free Retail MRP, Product Title & Expiry Barcode Sticker Generator",
    subtitle:
      "Design commercial retail barcode stickers featuring Store Name, Product Title, MRP (INR ₹, USD $, EUR €, GBP £), Incl. of all taxes note, Batch/Lot, MFG & Expiry dates with zero server uploads.",
    targetPath: "/ean13-generator",
    ctaLabel: "Open Retail MRP Sticker Builder",
    specs: [
      "Three ready-to-print retail sticker templates: Classic MRP Tag, Pharmacy Expiry Label, and Compact Kirana Sticker.",
      "Instant exports in 300 DPI PNG, infinite-resolution True Vector SVG, single label PDF, A4 sticker sheets (24-up, 30-up, 40-up, 10-up), and multi-page Bulk A4 PDF booklets.",
      "Built-in Zebra ZPL II and TSC TSPL thermal printer command generator for 50x30 mm direct thermal sticker rolls.",
      "Full local browser privacy with Saved Projects Vault support and shareable ERP/spreadsheet query links (?stk=1&mrp=...&exp=...).",
    ],
    faqs: [
      {
        question: "Can I print the Indian Rupee symbol (₹) and Incl. of all taxes on barcode stickers?",
        answer:
          "Yes. The Retail Sticker Builder renders true Unicode ₹, $, €, and £ currency symbols across PNG, Vector SVG, single PDF, and A4 sticker sheet exports.",
      },
      {
        question: "Which sticker layout is best for Kirana stores, supermarkets, and pharmacies?",
        answer:
          "Use Classic MRP Tag (24-up A4) for packaged consumer goods, Pharmacy Expiry Label for high-contrast Batch/MFG/EXP medical cartons, and Compact Kirana Sticker for 30-up/40-up small shelf tags.",
      },
      {
        question: "Are my retail product prices and batch numbers uploaded to any server?",
        answer:
          "No. Every barcode, sticker canvas, SVG, PDF sheet, and thermal script renders 100% locally inside your browser memory.",
      },
    ],
  },
  "/upi-qr-standee-generator": {
    badge: "Merchant Counter Payment Suite",
    title: "Free Printable UPI Payment QR Standee Generator (A5, A4 & Foldable Tent PDF)",
    subtitle:
      "Build crisp counter payment standees for BHIM, Google Pay, PhonePe, and Paytm with your store name, UPI ID (VPA), optional fixed amount, brand color themes, and 100% private local PDF/PNG/SVG export.",
    targetPath: "/?drawer=standee&tpl=upi_counter",
    ctaLabel: "Open UPI QR Standee Builder",
    specs: [
      "Standards-compliant upi://pay?pa=...&pn=...&cu=INR QR payloads with High (H) error correction for reliable scanning on laminated acrylic standees.",
      "Export print-ready A5 counter cards (148 x 210 mm), A4 wall posters (210 x 297 mm), or two-sided foldable A4 table tent PDFs with center crease line.",
      "Choose from Royal Blue, Emerald Pay, Warm Saffron, and ink-saving Classic Black print themes with optional dashed scissor cut border.",
      "Auto-saves active drafts and named shop standee presets locally in your browser so returning store owners never re-enter UPI details.",
    ],
    faqs: [
      {
        question: "Does this UPI QR standee work with Google Pay, PhonePe, Paytm, and BHIM?",
        answer:
          "Yes. Every standee encodes the official NPCI upi://pay deep-link specification supported by all major Indian UPI payment apps.",
      },
      {
        question: "Can I print a two-sided table tent standee on regular A4 paper?",
        answer:
          "Yes. Select A4 Table Tent to download a portrait A4 PDF with the top half rotated 180 degrees and a dashed center fold line.",
      },
      {
        question: "Is my UPI ID or store payment amount sent to any external server?",
        answer:
          "No. All QR generation, canvas rendering, and PDF/PNG/SVG exports run strictly inside your browser with zero uploads.",
      },
    ],
  },
  "/wifi-qr-card-generator": {
    badge: "Hospitality & Guest Access Suite",
    title: "Free Printable Guest Wi-Fi QR Card Generator (WPA/WPA2/WPA3 & Open Networks)",
    subtitle:
      "Create stylish Guest Wi-Fi QR cards and foldable table tents for cafés, restaurants, hotels, clinics, and offices so visitors connect instantly using their smartphone camera.",
    targetPath: "/?drawer=standee&tpl=wifi_guest",
    ctaLabel: "Open Guest Wi-Fi QR Builder",
    specs: [
      "Encodes standard WIFI:T:WPA|WEP|nopass;S:...;P:...;; payloads compatible with iOS Camera and Android built-in QR scanners.",
      "Properly escapes special characters (\\, ;, ,, :, \") inside network SSIDs and passwords to prevent scan failures.",
      "Displays both the scannable QR code and a clean readable SSID + Password box for laptops and manual entry.",
      "Save multiple café, lobby, or office Wi-Fi cards locally and export in A5 Standee, A4 Poster, A4 Foldable Tent PDF, PNG, or Vector SVG.",
    ],
    faqs: [
      {
        question: "Will iPhone and Android cameras auto-join Wi-Fi from this QR card?",
        answer:
          "Yes. Modern iOS and Android cameras recognize the WIFI QR standard and prompt guests to join your network in one tap.",
      },
      {
        question: "Can I create a Wi-Fi card for an open guest hotspot without a password?",
        answer:
          "Yes. Select Open (No Password) under Security to generate a password-free WIFI:T:nopass payload and clean Open Network label.",
      },
      {
        question: "Is my Wi-Fi password uploaded anywhere when generating the card?",
        answer:
          "Never. Wi-Fi credentials stay strictly inside your browser memory and optional local storage presets.",
      },
    ],
  },
  "/csv-mrp-barcode-label-generator": {
    badge: "Bulk Retail & Pharmacy Automation",
    title: "Free CSV to Unique MRP Barcode Sticker A4 PDF Booklet Generator",
    subtitle:
      "Upload a CSV file or paste product rows to generate multi-page A4 PDF sticker booklets where every label prints its own unique barcode, product title, MRP, net weight, batch, MFG, EXP date, and copy count.",
    targetPath: "/?drawer=csv-mrp",
    ctaLabel: "Open CSV MRP Sticker Builder",
    specs: [
      "RFC-4180 client-side CSV parser with automatic column detection for barcode/SKU, product title, MRP, net weight, batch/lot, MFG, EXP, and copies.",
      "Supports Auto-Detect format switching across EAN-13, UPC-A, EAN-8, Code 128, and QR codes with safe fallback to Code 128 on check-digit mismatches.",
      "Renders per-row unique stickers across 24-up (3x8), 30-up (3x10), 40-up (4x10), and 10-up (2x5) A4 sticker sheets with Classic MRP, Pharmacy Expiry, and Compact Kirana templates.",
      "Includes downloadable sample CSV template, row-1 live canvas preview, local template saving, and fast cached PDF rendering for up to 400 stickers per export.",
    ],
    faqs: [
      {
        question: "Can I print different quantities of each product in one A4 PDF?",
        answer:
          "Yes. Include a copies or qty column in your CSV to repeat each unique product sticker automatically without manual duplication.",
      },
      {
        question: "What happens if one row has an invalid EAN-13 check digit?",
        answer:
          "The exporter safely falls back to Code 128 for that row so your entire bulk PDF booklet completes without crashing.",
      },
      {
        question: "Does uploading my product inventory CSV transmit prices to a server?",
        answer:
          "No. CSV parsing, barcode rendering, and multi-page A4 PDF generation execute 100% locally inside your browser.",
      },
    ],
  },
  "/thermal-roll-barcode-label-pdf": {
    badge: "Exact-Size Thermal Roll Printing",
    title: "Free Thermal Roll Barcode Label PDF Generator (50x25, 40x30, Custom mm/in)",
    subtitle:
      "Export razor-sharp, exact-page-size thermal roll PDFs, 300 DPI PNGs, and ZPL II / TSPL printer commands for Zebra, TSC, Xprinter, Rongta, and DYMO label printers — with 1 to 4 labels across.",
    targetPath: "/?drawer=thermal-roll",
    ctaLabel: "Open Thermal Roll Builder",
    specs: [
      "Built-in presets for 50x25mm (2x1 in), 38x25mm (1.5x1 in), 40x30mm, 50x38mm, 75x50mm (3x2 in), 100x50mm (4x2 in), 100x150mm (4x6 in), plus custom mm or inch dimensions.",
      "Supports 1-up, 2-up, 3-up, and 4-up multi-column roll layouts with adjustable horizontal gap, vertical gap, outer margins, and 1 to 200 copies per PDF.",
      "Includes optional top product title, bottom MRP/price line, 90-degree label rotation, cut guides, and live true-scale liner strip preview.",
      "Generates brand-ready ZPL II and TSPL command snippets alongside exact-dimension PDFs and 300 DPI PNG downloads with zero server uploads.",
    ],
    faqs: [
      {
        question: "Why should I use exact-size thermal roll PDF instead of A4 PDF?",
        answer:
          "Thermal printers feed continuous rolls of narrow stock such as 50x25mm or 40x30mm. Exporting an exact-size PDF prevents browser scaling shrinkage and misaligned gaps.",
      },
      {
        question: "Can I print two barcodes side-by-side on a dual-column roll?",
        answer:
          "Yes. Select 2 Up (Dual Roll) and set your column gap in millimeters; Barcoder Pro automatically calculates the total roll width and exports multi-copy rows cleanly.",
      },
      {
        question: "Which thermal printer brands are supported?",
        answer:
          "The builder outputs exact-size PDFs and 300 DPI PNGs compatible with any printer driver, plus ZPL II and TSPL snippets for Zebra, TSC, Xprinter, Rongta, TVS LP, and DYMO models.",
      },
    ],
  },
  "/4x6-shipping-label-generator": {
    badge: "E-Commerce & Courier Dispatch",
    title: "Free 4x6 Shipping & Courier Label Builder (100x150mm PDF, PNG & ZPL II)",
    subtitle:
      "Design clean, carrier-ready 4x6 inch (100x150mm) parcel shipping labels featuring COD/Prepaid badges, From/To addresses, Order ID, weight, dimensions, fragile badge, and crisp Code 128 AWB tracking barcodes.",
    targetPath: "/?drawer=shipping",
    ctaLabel: "Open 4x6 Shipping Builder",
    specs: [
      "Standard 100x150mm (4x6 in) thermal PDF output scaled accurately for desktop courier printers and warehouse dispatch stations.",
      "Dedicated fields for COD or Prepaid status badge, COD amount, courier name, order ID, package weight, dimensions, fragile mark, and return-address auto-save.",
      "Renders scannable Code 128 AWB tracking barcodes with 1-click sync back to the main Barcoder Pro studio and scannability contrast checker.",
      "Downloads high-resolution 800x1200 PNG and copies 203 DPI Zebra ZPL II code directly in your browser with zero customer data leaving your device.",
    ],
    faqs: [
      {
        question: "Are customer addresses uploaded to a cloud database?",
        answer:
          "No. Sender and recipient addresses stay 100% inside your browser memory, with optional local storage persistence only for your own return address convenience.",
      },
      {
        question: "Can I print COD and Prepaid courier labels separately?",
        answer:
          "Yes. Toggle between COD (with collection amount) and Prepaid badges instantly to make sorting easier for courier pickup staff.",
      },
      {
        question: "Does the 4x6 shipping label export Zebra ZPL II commands?",
        answer:
          "Yes. Copy the generated 203 DPI ZPL II snippet in one click for direct printing on Zebra ZD/GK and compatible thermal label printers.",
      },
    ],
  },
  "/barcode-scan-verifier": {
    badge: "Pre-Print Quality Verification",
    title: "Free Online Barcode Scan Verifier & 650nm Red-Laser Decode Test",
    subtitle:
      "Catch unreadable labels before printing a full roll. Run multi-pass optical decode verification, check left and right quiet-zone margins in pixels, validate GS1 check digits, and simulate thermal ink bleed right inside your browser.",
    targetPath: "/?drawer=verify",
    ctaLabel: "Open Scan Verifier Tool",
    specs: [
      "Multi-pass optical verification tests Standard Decode, 650nm Red-Laser reflectance channel, Thermal Ink Bleed blur simulation, and Minimal Quiet-Zone stress checks.",
      "Measures true left/right quiet-zone pixel buffers and rendered luminance contrast directly from the generated canvas without uploading images.",
      "Verifies GS1 Modulo-10 check digits mathematically across EAN-13, EAN-8, UPC-A, ITF-14, and ISBN-13 barcodes.",
      "Supports uploading camera photos of printed stickers to verify real-world scannability and load decoded codes back into the studio in one click.",
    ],
    faqs: [
      {
        question: "Why can a red barcode scan on my phone screen yet fail at a billing counter?",
        answer:
          "Retail handheld laser scanners shine 630 to 660 nm red light. Red, orange, or yellow bars reflect red laser light similarly to white paper, so the scanner sees zero contrast.",
      },
      {
        question: "What quiet-zone margin does a linear retail barcode require?",
        answer:
          "GS1 standards require clear unprinted white space on both the left and right sides of the bars (at least 10x the narrowest bar width) so the scanner can detect start and stop patterns.",
      },
      {
        question: "Can I test a photo of an already printed label sticker?",
        answer:
          "Yes. Inside the Scan Verify tab, upload any label photo to decode the printed barcode locally in Chromium browsers and verify payload accuracy.",
      },
    ],
  },
  "/jewelry-apparel-pharmacy-barcode-tags": {
    badge: "Specialty Mini Label Presets",
    title: "Jewelry Flag Tag, Apparel Hang Tag & Pharmacy Vial Label Maker",
    subtitle:
      "Print precision mini barcode labels tailored for jewelry showrooms, clothing boutiques, and medical dispensaries. Generate 55x12mm butterfly jewelry tags (54-up A4), 40x70mm punched apparel hang tags (12-up A4), and 38x25mm Rx pharmacy vial labels (36-up A4) with exact thermal roll PDFs and shareable team preset links.",
    targetPath: "/?drawer=mini-tags",
    ctaLabel: "Open Mini Tags Studio",
    specs: [
      "55 x 12 mm Jewelry Flag Tag layout with center fold line indicator, 916 purity/karat badge, net weight, HUID Hallmark code, and Code 128 SKU bar.",
      "40 x 70 mm Boutique Apparel Hang Tag with optional punch-hole guide, crisp size block, fabric/care metadata, bold MRP, and scan-ready barcode.",
      "38 x 25 mm Pharmacy Vial & Blister Label featuring an Rx header bar, dosage notes, batch number, expiry date, MRP, and crisp dispensary barcode.",
      "Exports A4 multi-up PDF sticker booklets, exact single-tag thermal roll PDFs, 300 DPI PNGs, and one-click shareable team preset URLs.",
    ],
    faqs: [
      {
        question: "How many 55x12mm jewelry flag tags fit on a single A4 sheet?",
        answer:
          "The A4 jewelry sheet preset arranges 3 columns by 18 rows for 54 butterfly/dumbbell flag tags per page, complete with optional cut borders and center fold guides.",
      },
      {
        question: "Can I print these mini labels on a direct thermal roll printer?",
        answer:
          "Yes. Click the Thermal PDF export button inside the Mini Tags tab to generate a multi-page vector-crisp PDF sized to exact 55x12mm, 40x70mm, or 38x25mm roll dimensions.",
      },
      {
        question: "Can store managers share a pre-configured mini tag template with billing staff?",
        answer:
          "Yes. Use the Share Preset Link button in Mini Tags or Step 1 to copy a URL containing your exact barcode type, payload, fields, and print options for one-click loading on any team computer.",
      },
    ],
  },
  "/csv-thermal-roll-mini-tag-batch-generator": {
    badge: "Batch CSV Thermal & Specialty Tags",
    title: "CSV to Thermal Roll PDF & Jewelry / Apparel / Pharmacy Batch Maker",
    subtitle:
      "Turn any inventory spreadsheet CSV into hundreds of scan-ready barcodes across 50x25mm or 40x30mm thermal roll PDFs (1-up or 2-up), 55x12mm jewelry flag tags, 40x70mm apparel hang tags, and 38x25mm pharmacy vial labels—with one-click Shop Brand Kit auto-fill.",
    targetPath: "/?drawer=csv-thermal",
    ctaLabel: "Open CSV Thermal & Mini Batch",
    specs: [
      "RFC-4180 CSV parser auto-maps barcode, product title, MRP/price, purity/size/dosage, batch/weight, EXP/HUID/care, and per-row copy quantities.",
      "Exports exact-size 203 DPI thermal roll PDFs (50x25mm, 38x25mm, 40x30mm, 50x38mm, 75x50mm, 100x50mm) with 1-across or 2-across twin roll rows.",
      "Batch-prints CSV rows directly into Specialty Mini Tags (Jewelry Flag Tag 54-up, Apparel Hang Tag 12-up, Pharmacy Vial 36-up) on A4 sheets or exact roll PDFs.",
      "Integrates with Saved Shop Brand Kit so your store name, currency symbol, tax line, and default thermal roll preset auto-fill every batch run.",
    ],
    faqs: [
      {
        question: "Can I print different copy counts for each product in one CSV batch?",
        answer:
          "Yes. Include a copies or qty column in your CSV file so Barcoder Pro automatically expands each unique barcode and metadata row by its exact label count up to 400 labels per batch.",
      },
      {
        question: "Does the CSV batch generator support 2-across twin thermal label rolls?",
        answer:
          "Yes. Switch Labels Across Roll to 2-Across in Thermal Roll mode to output double-width roll pages formatted cleanly for 50x25mm, 38x25mm, and 40x30mm two-column rolls.",
      },
      {
        question: "How does Saved Shop Brand Kit speed up repeat CSV label runs?",
        answer:
          "Save your Shop Name, currency prefix, default thermal size, and mini tag style once in the Shop Brand Kit bar to auto-fill Retail MRP, Thermal Roll, Mini Tags, CSV Batch, Standees, and Shipping labels automatically.",
      },
    ],
  },
};

const BLOG_ARTICLE_SPECS: Record<string, BlogSummarySpec> = {
  "/blog/what-is-code128": {
    title: "Understanding Code 128: The Industry Standard for Shipping & Logistics",
    tag: "Logistics & Shipping",
    readTime: "6 min read",
    tldr:
      "Code 128 (ISO/IEC 15417) encodes all 128 ASCII characters across three automatic switching subsets (A, B, C) protected by a mandatory Modulo-103 weighted check character, making it the compact standard for Amazon FNSKU, warehouse SKUs, and courier airbills.",
    keyPoints: [
      "Subset C doubles numeric density by encoding two digits per symbol character (00-99).",
      "Automatic Modulo-103 checksum prevents silent read errors on fast thermal conveyor scanners.",
      "Minimum recommended quiet zone is 10x the narrowest bar width (X-dimension) on left and right ends.",
    ],
    recommendedToolPath: "/code128-generator",
    recommendedToolLabel: "Launch Code 128 Generator",
  },
  "/blog/what-is-ean13": {
    title: "The Anatomy of EAN-13 Product Barcodes: From Country Prefix to Checksum Calculation",
    tag: "Retail POS",
    readTime: "7 min read",
    tldr:
      "EAN-13 (ISO/IEC 15420 / GTIN-13) is the global 13-digit supermarket point-of-sale standard combining a 3-digit GS1 prefix (e.g. 890 for India, 500-509 for UK), manufacturer/item digits, and a Modulo-10 check digit calculated with alternating 1x and 3x weights.",
    keyPoints: [
      "Standard 100% nominal retail dimensions: 37.29 mm wide by 25.93 mm high (80%-200% allowable magnification).",
      "Requires pure dark (#000000) bars over solid matte white (#FFFFFF) quiet zones (3.63 mm left, 2.31 mm right).",
      "Only officially licensed GS1 GTIN prefixes should be registered for global retail supermarket checkout.",
    ],
    recommendedToolPath: "/ean13-generator",
    recommendedToolLabel: "Launch EAN-13 Generator",
  },
  "/blog/what-is-upc": {
    title: "Master Guide to UPC-A and UPC-E Retail Barcodes in North America",
    tag: "E-Commerce",
    readTime: "5 min read",
    tldr:
      "UPC-A is the standard 12-digit GS1 retail POS barcode across the United States and Canada (functionally EAN-13 with a leading zero), while UPC-E applies lossless zero-suppression to fit compact cans and cosmetics.",
    keyPoints: [
      "UPC-A structure: 1 Number System digit + 5 Manufacturer digits + 5 Item digits + 1 Modulo-10 Checksum digit.",
      "UPC-E shrinks eligible 12-digit GTINs with blocks of four or more zeros down to 6 suppressed digits.",
      "Walmart, Target, and Amazon US require verified GS1 company prefixes for marketplace listings.",
    ],
    recommendedToolPath: "/upca-generator",
    recommendedToolLabel: "Launch UPC-A Generator",
  },
  "/blog/barcode-vs-qr-code": {
    title: "Linear (1D) Barcodes vs. 2D QR Codes: Quantitative Technical Comparison",
    tag: "Technical Analysis",
    readTime: "8 min read",
    tldr:
      "1D linear barcodes (Code 128, EAN-13, UPC-A) store compact numeric or alphanumeric keys read by horizontal red-laser POS scanners, whereas 2D matrix codes (QR, DataMatrix, PDF417, Aztec) encode up to thousands of bytes with Reed-Solomon damage recovery.",
    keyPoints: [
      "1D laser checkout compatibility: UPC-A & EAN-13 remain essential for legacy supermarket laser beds.",
      "2D QR capacity: Up to 4,296 alphanumeric chars or 2,953 UTF-8 bytes with Level L/M/Q/H (up to 30%) recovery.",
      "Use GS1 Digital Link or DataMatrix when transitioning packaging toward omnichannel smartphone + POS scanning.",
    ],
    recommendedToolPath: "/qr-code-generator",
    recommendedToolLabel: "Open Smart QR Studio",
  },
  "/blog/gs1-guide": {
    title: "Universal GS1 Compliance: How to Properly Register Commercial Goods",
    tag: "GS1 Compliance",
    readTime: "10 min read",
    tldr:
      "Selling branded products in national retail chains or Amazon requires licensing an authentic GS1 Company Prefix from your local GS1 member office (GS1 India, GS1 US, GS1 UK), assigning unique GTIN-12/13/14 identifiers, and validating Modulo-10 check digits before press runs.",
    keyPoints: [
      "Obtain your verified company prefix directly from GS1 so merchant ownership records match retail databases.",
      "Verify check digits using Modulo-10 calculation before submitting artwork or carton labels.",
      "Use GS1-128 FNC1 Application Identifiers like (01) GTIN, (10) Batch, and (17) Expiry for pallet logistics.",
    ],
    recommendedToolPath: "/gs1-barcode-generator",
    recommendedToolLabel: "Open GS1-128 Generator",
  },
  "/blog/ean13-vs-code128": {
    title: "EAN-13 vs. Code 128: Choosing the Right Barcode for Your Business",
    tag: "Symbology Comparison",
    readTime: "6 min read",
    tldr:
      "Choose EAN-13 strictly for 13-digit numeric retail POS consumer packaging sold across stores; choose Code 128 for internal alphanumeric SKUs, Amazon FNSKU stickers, courier tracking numbers, and pallet/bin tags.",
    keyPoints: [
      "Character rule: EAN-13 accepts numeric digits only (12 payload + 1 check digit); Code 128 encodes full ASCII.",
      "Density: Code 128 Subset C compresses paired numeric shipping IDs far tighter than fixed-width EAN-13.",
      "Print flexibility: Code 128 adapts dynamically to narrow shelf labels and 203/300 DPI thermal courier rolls.",
    ],
    recommendedToolPath: "/ean13-generator",
    recommendedToolLabel: "Compare in Generator Studio",
  },
  "/blog/print-quality-dpi-guide": {
    title: "Barcode Print Quality & Thermal DPI Guide: Preventing Scan Errors",
    tag: "Thermal Printing",
    readTime: "7 min read",
    tldr:
      "Eliminate rejected retail and fulfillment center shipments by matching narrow-bar X-dimensions directly to native thermal printer head dots (203, 300, or 600 DPI), using vector SVG/ZPL/TSPL outputs, and keeping printing scale at 100% Actual Size.",
    keyPoints: [
      "Always match X-dimension width to an integer multiple of printer dots (1 dot at 203 DPI = 0.125 mm).",
      "Disable browser 'Fit to Page' scaling and avoid ink-spreading glossy papers when printing high-density labels.",
      "Test-scan physical printed labels with our Camera Barcode Scanner prior to large batch production runs.",
    ],
    recommendedToolPath: "/bulk-barcode-generator",
    recommendedToolLabel: "Open Bulk & A4 Print Studio",
  },
  "/blog/barcode-scanner-app-guide": {
    title: "Mobile Camera Barcode Scanning: Best Practices & Optical Physics",
    tag: "Optical Scanning",
    readTime: "6 min read",
    tldr:
      "Modern HTML5 WebRTC camera streams combined with native BarcodeDetector and multi-pass threshold decoding read 1D retail barcodes and 2D QR/DataMatrix symbols reliably in-browser without uploading sensitive product frames to remote servers.",
    keyPoints: [
      "Hold labels 10-20 cm away under diffuse glare-free illumination with full white quiet zones visible.",
      "Inverted white-on-black codes and scratched thermal ribbons benefit from multi-pass grayscale thresholding.",
      "Export scanned warehouse inventories directly to clean timestamped CSV spreadsheets offline.",
    ],
    recommendedToolPath: "/barcode-scanner",
    recommendedToolLabel: "Open Live Camera Scanner",
  },
};

const STATIC_ROUTE_SPECS: Record<string, StaticRouteSpec> = {
  "/saved-projects": {
    heading: "Saved Barcode Projects & Encrypted Favorites Vault",
    tldr:
      "Store, organize, search, and re-export recurring retail SKUs, branded QR codes, custom foreground/background palettes, and printed footer tags locally in your browser with optional AES-256-GCM PBKDF2 Vault Lock.",
    bullets: [
      "Save up to 100 complete barcode/QR presets including scale density, error correction, frame style, and label tags.",
      "Optional zero-knowledge Web Crypto AES-256-GCM Vault Encryption keeps commercial catalogs private locally.",
      "Export portable JSON backups or send saved collections straight into the Bulk Batch Creator.",
    ],
    links: [
      { label: "Open Single Generator Studio", href: "/" },
      { label: "Open Bulk Batch Creator", href: "/bulk-barcode-generator" },
    ],
  },
  "/developer-sdk": {
    heading: "Developer JS SDK, Deep-Link URL Formula & Thermal ZPL/TSPL Guide",
    tldr:
      "Embed privacy-first barcode generation into ERP dashboards, Google Sheets, Excel spreadsheets, and warehouse terminals using deep-link URL parameters (?type=CODE128&data=SKU&tag=Label) or ready-to-print Zebra ZPL II and TSC TSPL thermal scripts.",
    bullets: [
      "Google Sheets / Excel HYPERLINK deep-link formula with full type, data, fg, bg, and label tag support.",
      "Direct Zebra ZPL II (^XA...^XZ) and TSC TSPL thermal printer command script builder at 203/300/600 DPI.",
      "Zero server lock-in: pure client-side JS libraries (JsBarcode, bwip-js, qrcode) with vector SVG output.",
    ],
    links: [
      { label: "Open Barcode Studio", href: "/" },
      { label: "Open Warehouse SKU Generator", href: "/sku-generator" },
    ],
  },
  "/sku-generator": {
    heading: "Warehouse SKU Barcode Generator (Aisle, Prefix & Batch)",
    tldr:
      "Design clean sequential warehouse SKUs with custom prefixes (e.g. WH-A1-0001), live Code 128 / Code 39 / GS1-128 preview, CSV export, and one-click transfer into the Bulk A4 PDF & Vector SVG ZIP creator.",
    bullets: [
      "Structured aisle, rack, shelf, and numeric sequence generation without spreadsheet errors.",
      "Instant one-click transfer into Bulk Creator for multi-page A4 PDF sticker booklets.",
      "100% browser-local execution keeps proprietary warehouse topology private.",
    ],
    links: [
      { label: "Open Bulk A4 PDF & SVG Creator", href: "/bulk-barcode-generator" },
      { label: "Open Camera Audit Scanner", href: "/barcode-scanner" },
    ],
  },
  "/pricing": {
    heading: "Free Forever, Supported by Ads",
    tldr:
      "Barcoder Pro is Free Forever, supported by ads — no paid plans, subscriptions, GST billing, watermarks, or sign-up walls while keeping full ownership of your PNG, SVG, ZPL, TSPL, and PDF outputs.",
    bullets: [
      "Free Forever (₹0) across 18+ ISO/GS1 barcode and QR formats with zero account sign-up.",
      "Includes Bulk ZIP (PNG & Vector SVG), Multi-Page A4 PDF Sticker Sheets, Camera Scanner, and Saved Vault.",
      "Supported transparently via ads with zero payment collection.",
    ],
    links: [
      { label: "Start Generating Barcodes", href: "/" },
      { label: "Read Terms of Service", href: "/terms-of-service" },
    ],
  },
  "/faq": {
    heading: "Frequently Asked Questions — Commercial Barcodes & GS1 Compliance",
    tldr:
      "Clear engineering answers on commercial retail licensing, Amazon FBA FNSKU & UPC-A requirements, EAN-13 vs Code 128 usage, check-digit calculation, thermal DPI calibration, and offline browser privacy.",
    bullets: [
      "100% free commercial usage with no tracking, watermarks, or QR code scan caps.",
      "All encoding and camera frame analysis run strictly inside browser memory.",
      "Supports true vector SVG paths and Zebra/TSC thermal printer scripts alongside 300+ DPI PNG/PDF.",
    ],
    faqs: [...FAQ_PAGE_ITEMS],
    links: [
      { label: "Launch Barcode Generator", href: "/" },
      { label: "Read GS1 Engineering Guide", href: "/blog/gs1-guide" },
    ],
  },
  "/about-us": {
    heading: "About Barcoder Pro & Zero-Server Client-Side Architecture",
    tldr:
      "Engineered by Sukanta Singha in Berhampore, West Bengal, India, Barcoder Pro eliminates paywalls, forced subscriptions, and privacy-invasive SKU servers by executing industrial-grade barcode, QR, ZPL/TSPL, and camera decoding natively inside modern web browsers.",
    bullets: [
      "Founded and maintained by lead software engineer Sukanta Singha.",
      "Zero external database storage for customer SKUs, Wi-Fi passwords, UPI handles, or scanned camera frames.",
      "Offline-installable PWA compliant with GDPR, CCPA, and India DPDP Act 2023.",
    ],
    links: [
      { label: "View Author Profile", href: "/author" },
      { label: "Contact Support", href: "/contact-us" },
    ],
  },
  "/author": {
    heading: "Sukanta Singha — Lead Software Engineer & Creator of Barcoder Pro",
    tldr:
      "Sukanta Singha is a software engineer based in Berhampore, West Bengal, India, specializing in client-side optical barcode rendering, ISO/GS1 specification validation, thermal printhead calibration, and privacy-first PWAs.",
    bullets: [
      "Architect of Barcoder Pro's 18+ symbology rendering pipeline, Modulo-10/103 validators, and AES-256 local vault.",
      "Oversees technical corrections, symbology documentation updates, and GS1 compliance references.",
      "Maintains editorial verification standards across all technical documentation and GS1 tutorials.",
    ],
    links: [
      { label: "Read Engineering Blog", href: "/blog" },
      { label: "Read Editorial Policy", href: "/editorial-policy" },
    ],
  },
  "/contact-us": {
    heading: "Contact Support & Technical Engineering Desk",
    tldr:
      "Browse Barcoder Pro technical documentation, FAQ guides, and local workspace assistance resources for barcode specification and thermal printing workflows.",
    bullets: [
      "Maintained by Barcoder Pro Engineering (Sukanta Singha).",
      "Headquarters: Berhampore, West Bengal, India.",
      "Technical FAQ and Engineering Blog guides cover symbology rendering, GS1 validation, and thermal DPI troubleshooting.",
    ],
    links: [
      { label: "About Barcoder Pro", href: "/about-us" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
  "/privacy-policy": {
    heading: "Privacy Policy & Zero-Server SKU Data Guarantee",
    tldr:
      "Barcoder Pro generates, previews, scans, and exports all barcodes 100% locally in your browser under GDPR, CCPA, and India's Digital Personal Data Protection (DPDP) Act 2023—never uploading SKU values, QR payloads, or webcam frames to our servers.",
    bullets: [
      "Zero server persistence: input text, CSV files, and vault backups remain strictly on your local device.",
      "Consent-controlled analytics: Google Consent Mode v2 respects your Essential, Analytics, and Marketing choices.",
      "Privacy compliance aligned with GDPR, CCPA, and India DPDP Act 2023 local-only execution standards.",
    ],
    links: [
      { label: "Cookies Policy", href: "/cookies-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
    ],
  },
  "/terms-of-service": {
    heading: "Terms of Service & Royalty-Free Commercial License",
    tldr:
      "All 1D barcodes and 2D QR codes produced on Barcoder Pro are granted royalty-free for worldwide commercial, retail, e-commerce, and industrial logistics use with mandatory pre-press sample test-scan responsibility.",
    bullets: [
      "Users retain full ownership over generated artwork without watermarks or usage quotas.",
      "Merchants remain responsible for licensing authentic GS1 GTIN prefixes before commercial retail submission.",
      "Always scan a test printout using hardware or smartphone scanners prior to bulk commercial runs.",
    ],
    links: [
      { label: "Print Verification Disclaimer", href: "/disclaimer" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
  "/editorial-policy": {
    heading: "Editorial Policy & ISO/GS1 Technical Verification Standards",
    tldr:
      "Every barcode tutorial, check-digit calculator, and DPI guide on Barcoder Pro is written and technically audited against ISO/IEC symbology standards (ISO 15417, 15420, 18004, 16022) and official GS1 specifications.",
    bullets: [
      "All check-digit formulas are verified programmatically in TypeScript rather than summarized loosely.",
      "Zero fabricated user metrics, fake testimonials, or unverified commercial claims.",
      "Corrections and specification updates are logged transparently with updated timestamps.",
    ],
    links: [
      { label: "View Technical Guides", href: "/blog" },
      { label: "Author Credentials", href: "/author" },
    ],
  },
  "/disclaimer": {
    heading: "Barcode Print Verification & Scanner Tolerance Disclaimer",
    tldr:
      "Printed barcode scannability depends on physical substrate contrast, thermal head temperature, DPI alignment, ink spread, and quiet-zone margins—always perform a physical sample scan test before printing large commercial runs.",
    bullets: [
      "Verify check digits and GS1 prefix allocations before printing product packaging.",
      "Print A4 label sheets at 100% Actual Size with browser Fit-to-Page scaling disabled.",
      "Use Barcoder Pro's built-in Camera Barcode Scanner or a laser hardware scanner to grade sample labels.",
    ],
    links: [
      { label: "Read Thermal DPI Guide", href: "/blog/print-quality-dpi-guide" },
      { label: "Open Camera Scanner", href: "/barcode-scanner" },
    ],
  },
  "/cookies-policy": {
    heading: "Cookies, Local Storage & Consent Preferences Policy",
    tldr:
      "Barcoder Pro stores essential workspace preferences, theme state, cookie consent choice, and Saved Projects locally in browser storage while Google AdSense and Adsterra ad scripts may use cookies for ad delivery.",
    bullets: [
      "Essential localStorage keeps dark/light mode, Saved Projects, recent barcode history, and cookie consent choice on your device.",
      "Google AdSense and Adsterra ad networks may use cookies or device signals to deliver and measure ads.",
      "Camera scanning uses navigator.mediaDevices.getUserMedia only after you grant browser permission.",
    ],
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
  "/refund-policy": {
    heading: "Refund Policy — Ads-Only Free Forever Model",
    tldr:
      "Barcoder Pro is Free Forever, supported by ads. There are no paid plans, no subscriptions, no GST billing, and no payments collected on this website.",
    bullets: [
      "All barcode and QR code tools run Free Forever (₹0) with zero charge or billing.",
      "No paid plans or subscriptions are active, so no payment collection or refund applies.",
      "Supported transparently via privacy-conscious ad delivery.",
    ],
    links: [
      { label: "View Free Model", href: "/pricing" },
      { label: "Technical FAQ", href: "/faq" },
      { label: "Terms of Service", href: "/terms-of-service" },
    ],
  },
  "/reviews": {
    heading: "Merchant Feedback & Real-World Barcode Use Cases",
    tldr:
      "Explore practical workflows and community feedback shared by warehouse coordinators, Amazon FBA sellers, publishers, and retail store teams using Barcoder Pro locally.",
    bullets: [
      "Real client-side reviews submitted within the app—zero fabricated counters or fake star averages.",
      "Built for fast 1-click thermal printing, vector SVG artwork, and multi-page A4 sticker booklets.",
    ],
    links: [
      { label: "Share Feedback", href: "/feedback" },
      { label: "Open Studio", href: "/" },
    ],
  },
  "/feedback": {
    heading: "Submit Merchant Feedback & Feature Requests",
    tldr:
      "Share feature suggestions, printer model compatibility feedback, or symbology requests directly with the Barcoder Pro engineering team.",
    bullets: [
      "Helps prioritize thermal label stock sizes, symbology presets, and bulk workflow improvements.",
      "Submitted feedback and ratings remain stored strictly inside your local browser.",
    ],
    links: [
      { label: "Contact Support", href: "/contact-us" },
      { label: "Open Studio", href: "/" },
    ],
  },
  "/search": {
    heading: "Search All 18+ Barcode Generators, Tools & Technical Guides",
    tldr:
      "Quickly jump to any Barcoder Pro symbology generator (Code 128, EAN-13, UPC-A, GS1-128, QR, DataMatrix, PDF417, Aztec), bulk A4 PDF creator, camera scanner, or ISO engineering tutorial.",
    bullets: [
      "Supports direct query lookup (?q=ean13) across generators, B2B label workflows, and GS1 guides.",
      "Zero external search trackers—instant filtering inside the browser.",
    ],
    links: [
      { label: "Code 128 Generator", href: "/code128-generator" },
      { label: "EAN-13 Generator", href: "/ean13-generator" },
      { label: "QR Code Studio", href: "/qr-code-generator" },
      { label: "Bulk Batch Creator", href: "/bulk-barcode-generator" },
    ],
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildFooterHtml(): string {
  const formatLinks = Object.values(SYMBOLOGY_SEO_SPECS)
    .filter((spec) => spec.routePath !== "/" && spec.routePath !== "/bulk-barcode-generator")
    .map((spec) => `<a href="${escapeHtml(spec.routePath)}" style="color: #93c5fd; margin: 0 6px;">${escapeHtml(spec.shortName)}</a>`)
    .join(" ");
  const langLinks = INDIAN_LANG_LIST.map(
    (item) => `<a href="${escapeHtml(item.path)}" hreflang="${escapeHtml(item.hreflang)}" style="color: #cbd5e1; margin: 0 6px;">${escapeHtml(item.nativeName)}</a>`
  ).join(" ");
  return `<footer style="background: #0f172a; color: #94a3b8; text-align: center; padding: 24px 16px; font-size: 14px;">
    <nav aria-label="Primary Footer Links" style="margin-bottom: 10px;">
      <a href="/" style="color: #93c5fd; margin: 0 8px;">Studio</a>
      <a href="/bulk-barcode-generator" style="color: #93c5fd; margin: 0 8px;">Bulk Creator</a>
      <a href="/barcode-scanner" style="color: #93c5fd; margin: 0 8px;">Scanner</a>
      <a href="/pricing" style="color: #93c5fd; margin: 0 8px;">Pricing</a>
      <a href="/blog" style="color: #93c5fd; margin: 0 8px;">Blog</a>
      <a href="/faq" style="color: #93c5fd; margin: 0 8px;">FAQ</a>
      <a href="/about-us" style="color: #93c5fd; margin: 0 8px;">About</a>
      <a href="/privacy-policy" style="color: #93c5fd; margin: 0 8px;">Privacy</a>
      <a href="/terms-of-service" style="color: #93c5fd; margin: 0 8px;">Terms</a>
      <a href="/contact-us" style="color: #93c5fd; margin: 0 8px;">Contact</a>
      <a href="/search" style="color: #93c5fd; margin: 0 8px;">Directory</a>
    </nav>
    <nav aria-label="All 18 Barcode Symbology Generators" style="margin-bottom: 10px; font-size: 12px;">
      <span style="color: #cbd5e1;">Formats:</span> ${formatLinks}
    </nav>
    <nav aria-label="Indian Language Editions" style="margin-bottom: 10px; font-size: 12px;">
      <span style="color: #94a3b8;">India Languages:</span> ${langLinks}
    </nav>
    <p>&copy; 2026 Barcoder Pro. All Rights Reserved. Created by Sukanta Singha, Berhampore, West Bengal, India.</p>
  </footer>`;
}

function renderFaqSection(faqs: Array<{ question: string; answer: string }>): string {
  if (!faqs || faqs.length === 0) return "";
  const items = faqs
    .map(
      (item) => `<div style="margin-bottom: 16px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h3 style="margin: 0 0 6px 0; font-size: 16px; color: #0f172a;">${escapeHtml(item.question)}</h3>
        <p style="margin: 0; font-size: 14px; color: #334155;">${escapeHtml(item.answer)}</p>
      </div>`
    )
    .join("\n");

  return `<section style="margin-bottom: 32px;">
    <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Frequently Asked Technical Questions</h2>
    ${items}
  </section>`;
}

function renderLinksSection(heading: string, links: Array<{ label: string; href: string }>): string {
  if (!links || links.length === 0) return "";
  const listItems = links
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join("\n");
  return `<section style="margin-bottom: 32px;">
    <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">${escapeHtml(heading)}</h2>
    <ul style="line-height: 1.9;">${listItems}</ul>
  </section>`;
}

function renderSymbologyBody(spec: SymbologySeoSpec, meta: RouteMetadata): string {
  const h1 =
    spec.routePath === "/bulk-barcode-generator" || spec.routePath === "/barcode-scanner"
      ? spec.shortName
      : `Free ${spec.shortName} ${spec.formatId === "QR" ? "Maker" : "Barcode Generator"}`;

  const related = spec.relatedLinks.map((r) => ({ label: r.label, href: r.path }));

  return `<header style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <p style="margin: 0 0 6px 0; font-size: 12px; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.08em;">Barcoder Pro • ${escapeHtml(spec.isoStandard)}</p>
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">${escapeHtml(h1)}</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(meta.description)}</p>
  </header>
  <main style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <span>${escapeHtml(meta.breadcrumbLabel || spec.shortName)}</span>
    </nav>
    <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">Quick Technical Summary</h2>
      <p style="margin: 0; font-size: 15px;">${escapeHtml(spec.tldrSummary)}</p>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Symbology Engineering Specifications</h2>
      <ul style="line-height: 1.9;">
        <li><strong>Symbology Format:</strong> ${escapeHtml(spec.shortName)} (<code>${escapeHtml(spec.formatId)}</code>)</li>
        <li><strong>ISO / GS1 Standard:</strong> ${escapeHtml(spec.isoStandard)}</li>
        <li><strong>Allowed Character Set:</strong> ${escapeHtml(spec.characterSet)}</li>
        <li><strong>Check-Digit Validation:</strong> ${escapeHtml(spec.checkDigitRule)}</li>
        <li><strong>Recommended Print Resolution:</strong> ${escapeHtml(spec.recommendedDpi)}</li>
        <li><strong>Primary Applications:</strong> ${escapeHtml(spec.primaryUseCase)}</li>
        <li><strong>Sample Payload:</strong> <code>${escapeHtml(spec.sampleData)}</code></li>
      </ul>
    </section>
    ${renderFaqSection(spec.faqs)}
    ${renderLinksSection("Related Barcode Tools & Technical Guides", related)}
  </main>
  ${buildFooterHtml()}`;
}

function renderUseCaseBody(uc: UseCaseSummarySpec, meta: RouteMetadata): string {
  const bullets = uc.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join("\n");
  return `<header style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <p style="margin: 0 0 6px 0; font-size: 12px; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.08em;">${escapeHtml(uc.badge)}</p>
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">${escapeHtml(uc.title)}</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(uc.subtitle)}</p>
  </header>
  <main style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <span>${escapeHtml(meta.breadcrumbLabel || uc.title)}</span>
    </nav>
    <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">Workflow Overview</h2>
      <p style="margin: 0;">${escapeHtml(uc.subtitle)} Authored and maintained by Sukanta Singha for instant browser-local print production.</p>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Engineering Specifications</h2>
      <ul style="line-height: 1.9;">${bullets}</ul>
    </section>
    ${renderFaqSection(uc.faqs)}
    ${renderLinksSection("Launch Workflow Tools", [
      { label: uc.ctaLabel, href: uc.targetPath },
      { label: "Bulk Batch ZIP & A4 PDF Creator", href: "/bulk-barcode-generator" },
      { label: "Camera Barcode Audit Scanner", href: "/barcode-scanner" },
    ])}
  </main>
  ${buildFooterHtml()}`;
}

function renderBlogArticleBody(art: BlogSummarySpec, meta: RouteMetadata): string {
  const bullets = art.keyPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join("\n");
  return `<header style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <p style="margin: 0 0 6px 0; font-size: 12px; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.08em;">${escapeHtml(art.tag)} • ${escapeHtml(art.readTime)} • By Sukanta Singha</p>
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">${escapeHtml(art.title)}</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(meta.description)}</p>
  </header>
  <main style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <a href="/blog">Engineering Blog</a> &rsaquo; <span>${escapeHtml(meta.breadcrumbLabel || art.title)}</span>
    </nav>
    <article>
      <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
        <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">Engineering Summary</h2>
        <p style="margin: 0;">${escapeHtml(art.tldr)}</p>
      </section>
      <section style="margin-bottom: 32px;">
        <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Key Technical Specifications</h2>
        <ul style="line-height: 1.9;">${bullets}</ul>
      </section>
      ${renderLinksSection("Interactive Generator & Next Guides", [
        { label: art.recommendedToolLabel, href: art.recommendedToolPath },
        { label: "All Engineering Blog Articles", href: "/blog" },
        { label: "Bulk CSV & A4 Sticker Sheet Studio", href: "/bulk-barcode-generator" },
      ])}
    </article>
  </main>
  ${buildFooterHtml()}`;
}

function renderBlogIndexBody(meta: RouteMetadata): string {
  const items = Object.entries(BLOG_ARTICLE_SPECS)
    .map(
      ([href, art]) => `<li style="margin-bottom: 12px;">
        <a href="${escapeHtml(href)}" style="font-weight: 700;">${escapeHtml(art.title)}</a>
        <div style="font-size: 13px; color: #475569;">${escapeHtml(art.tag)} • ${escapeHtml(art.readTime)} — ${escapeHtml(art.tldr)}</div>
      </li>`
    )
    .join("\n");

  return `<header style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">Barcoder Pro Technical Engineering Blog</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(meta.description)}</p>
  </header>
  <main style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <span>Engineering Blog</span>
    </nav>
    <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">Human-Engineered Barcode &amp; GS1 Manuals</h2>
      <p style="margin: 0;">Complete technical guides authored by Sukanta Singha covering ISO/IEC 15417 Code 128, GTIN-13, UPC-A, 2D matrix recovery, and 203/300/600 DPI thermal printing tolerances.</p>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Published Technical Guides</h2>
      <ul style="list-style: none; padding: 0;">${items}</ul>
    </section>
  </main>
  ${buildFooterHtml()}`;
}

function renderStaticSpecBody(spec: StaticRouteSpec, meta: RouteMetadata): string {
  const bullets = spec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("\n");
  return `<header style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">${escapeHtml(spec.heading)}</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(meta.description)}</p>
  </header>
  <main style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <span>${escapeHtml(meta.breadcrumbLabel || spec.heading)}</span>
    </nav>
    <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">Overview</h2>
      <p style="margin: 0;">${escapeHtml(spec.tldr)}</p>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">Key Highlights</h2>
      <ul style="line-height: 1.9;">${bullets}</ul>
    </section>
    ${spec.faqs ? renderFaqSection(spec.faqs) : ""}
    ${renderLinksSection("Explore Tools & Resources", spec.links)}
  </main>
  ${buildFooterHtml()}`;
}

function renderIndianLangBody(page: IndianLangPageData): string {
  const bullets = page.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join("\n");
  const faqHtml = page.faqs
    .map(
      (item) => `<div style="margin-bottom: 16px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h3 style="margin: 0 0 6px 0; font-size: 16px; color: #0f172a;">${escapeHtml(item.question)}</h3>
        <p style="margin: 0; font-size: 14px; color: #334155;">${escapeHtml(item.answer)}</p>
      </div>`
    )
    .join("\n");

  const dirAttr = page.dir === "rtl" ? ' dir="rtl"' : "";
  return `<header lang="${escapeHtml(page.hreflang)}"${dirAttr} style="background: #0f172a; color: #ffffff; padding: 24px 16px; text-align: center;">
    <p style="margin: 0 0 6px 0; font-size: 12px; color: #93c5fd;">${escapeHtml(page.badge)}</p>
    <h1 style="margin: 0; font-size: 28px; font-weight: 800;">${escapeHtml(page.title)}</h1>
    <p style="margin: 8px auto 0 auto; max-width: 760px; font-size: 15px; opacity: 0.92;">${escapeHtml(page.subtitle)}</p>
  </header>
  <main lang="${escapeHtml(page.hreflang)}"${dirAttr} style="max-width: 1100px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; color: #334155;">
    <nav aria-label="Breadcrumb" style="font-size: 13px; margin-bottom: 18px; color: #64748b;">
      <a href="/">Home</a> &rsaquo; <span>${escapeHtml(page.nativeName)}</span>
    </nav>
    <section class="aeo-tldr-box" style="margin-bottom: 28px; padding: 18px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 18px;">${escapeHtml(page.overviewHeading)}</h2>
      <p style="margin: 0;">${escapeHtml(page.subtitle)}</p>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">${escapeHtml(page.specsHeading)}</h2>
      <ul style="line-height: 1.9;">${bullets}</ul>
    </section>
    <section style="margin-bottom: 32px;">
      <h2 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; font-size: 20px;">${escapeHtml(page.faqHeading)}</h2>
      ${faqHtml}
    </section>
    ${renderLinksSection(page.ctaLabel, [
      { label: page.ctaLabel, href: page.targetPath },
      { label: page.bulkCtaLabel, href: "/bulk-barcode-generator" },
      { label: page.backLabel, href: "/" },
    ])}
  </main>
  ${buildFooterHtml()}`;
}

/**
 * Generates authentic, crawlable static HTML inside <div id="root"> for each pre-rendered route
 * so AI engines (ChatGPT, Perplexity, Claude, Lovable) & Search bots read unique semantic content.
 */
export function buildPrerenderedRootHtml(routePath: string, meta: RouteMetadata): string {
  const effectivePath = meta.canonicalPath || routePath;

  const indianLangPage = INDIAN_LANG_PAGES[effectivePath];
  if (indianLangPage) {
    return renderIndianLangBody(indianLangPage);
  }

  const symSpec = SYMBOLOGY_SEO_SPECS[effectivePath];
  if (symSpec && effectivePath !== "/") {
    return renderSymbologyBody(symSpec, meta);
  }

  const useCaseSpec = USE_CASE_SPECS[effectivePath];
  if (useCaseSpec) {
    return renderUseCaseBody(useCaseSpec, meta);
  }

  if (effectivePath === "/blog") {
    return renderBlogIndexBody(meta);
  }

  const blogSpec = BLOG_ARTICLE_SPECS[effectivePath];
  if (blogSpec) {
    return renderBlogArticleBody(blogSpec, meta);
  }

  const staticSpec = STATIC_ROUTE_SPECS[effectivePath];
  if (staticSpec) {
    return renderStaticSpecBody(staticSpec, meta);
  }

  return renderStaticSpecBody(
    {
      heading: meta.title.split(" - ")[0],
      tldr: meta.description,
      bullets: [
        "100% client-side privacy-first barcode & QR generation with zero server SKU uploads.",
        "Exports true vector SVG, 300+ DPI PNG, multi-page A4 PDF booklets, and Zebra/TSC thermal scripts.",
      ],
      links: [
        { label: "Open Main Barcode Studio", href: "/" },
        { label: "Open Bulk Barcode Generator", href: "/bulk-barcode-generator" },
      ],
    },
    meta
  );
}

/**
 * Builds route-specific JSON-LD @graph matching visible page HTML 1:1.
 */
export function buildPrerenderedRouteLdJson(
  routePath: string,
  meta: RouteMetadata,
  origin: string
): string {
  const effectivePath = meta.canonicalPath || routePath;
  const baseOrigin = origin || "";
  const homeUrl = `${baseOrigin}/`;
  const canonicalUrl = `${baseOrigin}${effectivePath === "/" ? "/" : effectivePath}`;
  const socialImageUrl = `${baseOrigin}/og-image.png`;
  const isBlogArticle = effectivePath.startsWith("/blog/");
  const symSpec = SYMBOLOGY_SEO_SPECS[effectivePath];
  const indianLangPage = INDIAN_LANG_PAGES[effectivePath];
  const useCaseSpec = USE_CASE_SPECS[effectivePath];
  const staticSpec = STATIC_ROUTE_SPECS[effectivePath];

  const breadcrumbItems: Array<Record<string, unknown>> = [
    { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
  ];

  if (isBlogArticle) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: "Engineering Blog",
      item: `${baseOrigin}/blog`,
    });
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
      item: canonicalUrl,
    });
  } else if (effectivePath !== "/") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
      item: canonicalUrl,
    });
  }

  const graphNodes: Array<Record<string, unknown>> = [
    {
      "@type": "Organization",
      "@id": `${homeUrl}#organization`,
      name: "Barcoder Pro",
      url: homeUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseOrigin}/pwa-512x512.png`,
        width: 512,
        height: 512,
      },
      image: socialImageUrl,
      description:
        "Free, privacy-first online barcode and QR code generator suite for retail POS, Amazon FBA, logistics, and inventory management.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Berhampore",
        addressRegion: "West Bengal",
        addressCountry: "IN",
      },
      founder: {
        "@type": "Person",
        "@id": `${baseOrigin}/author#sukanta-singha`,
        name: "Sukanta Singha",
        jobTitle: "Lead Software Engineer & Creator",
        url: `${baseOrigin}/author`,
      },
      foundingDate: "2024",
      areaServed: "Worldwide",
    },
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      name: "Barcoder Pro",
      url: homeUrl,
      publisher: { "@id": `${homeUrl}#organization` },
      inLanguage: "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: `${baseOrigin}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];

  if (isBlogArticle) {
    graphNodes.push({
      "@type": "TechArticle",
      "@id": `${canonicalUrl}#article`,
      headline: meta.title,
      description: meta.description,
      url: canonicalUrl,
      mainEntityOfPage: canonicalUrl,
      image: socialImageUrl,
      datePublished: "2026-01-15T08:00:00+00:00",
      dateModified: "2026-12-14T08:00:00+00:00",
      inLanguage: "en-US",
      author: { "@id": `${baseOrigin}/author#sukanta-singha` },
      publisher: { "@id": `${homeUrl}#organization` },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", "h2", ".aeo-tldr-box"],
      },
    });
  } else {
    const isInfoPage =
      meta.category === "AboutPage" ||
      meta.category === "ContactPage" ||
      meta.category === "ProfilePage" ||
      meta.category === "WebPage";
    if (isInfoPage) {
      graphNodes.push({
        "@type": meta.category,
        "@id": `${canonicalUrl}#webapp`,
        name: meta.title.split(" - ")[0],
        alternateName: "Barcoder Pro",
        url: canonicalUrl,
        description: meta.description,
        author: { "@id": `${baseOrigin}/author#sukanta-singha` },
        publisher: { "@id": `${homeUrl}#organization` },
        inLanguage: meta.lang || "en-US",
      });
    }
  }

  const faqs = symSpec?.faqs || indianLangPage?.faqs || useCaseSpec?.faqs || staticSpec?.faqs;
  if (faqs && faqs.length > 0) {
    graphNodes.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      ...(indianLangPage ? { inLanguage: indianLangPage.hreflang } : {}),
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  if (
    effectivePath === "/" ||
    effectivePath.endsWith("-generator") ||
    effectivePath === "/blog" ||
    isBlogArticle
  ) {
    graphNodes.push({
      "@type": "HowTo",
      "@id": `${canonicalUrl}#howto-walkthrough`,
      name: `How to Generate Print-Ready ${
        symSpec ? symSpec.shortName : "Commercial"
      } Barcodes in Under 60 Seconds`,
      description:
        "Step-by-step interactive workflow covering ISO/GS1 symbology selection, Modulo-10/103 check-digit verification, 300 DPI thermal calibration, and vector SVG or A4 sticker export.",
      image: socialImageUrl,
      totalTime: "PT1M",
      supply: [
        { "@type": "HowToSupply", name: "Product SKU, GS1 GTIN digits, or QR payload" },
        { "@type": "HowToSupply", name: "Thermal label roll or A4 self-adhesive sticker sheet" },
      ],
      tool: [{ "@type": "HowToTool", name: "Barcoder Pro Client-Side Vector Engine" }],
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Select ISO/GS1 Barcode Symbology",
          text: "Choose EAN-13 or UPC-A for retail POS checkout, Code 128 or GS1-128 for warehouse cartons, or QR/DataMatrix for 2D payloads.",
          url: `${canonicalUrl}#generator`,
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Enter Payload & Verify Check Digit",
          text: "Type your SKU or GTIN digits—Barcoder Pro automatically validates Modulo-10 / Modulo-103 checksums in real time.",
          url: `${canonicalUrl}#generator`,
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Calibrate Quiet Zone & Thermal DPI",
          text: "Maintain dark bars on a solid white background with full quiet-zone margins matched to 203, 300, or 600 DPI printheads.",
          url: `${canonicalUrl}#educational-guide-hub`,
        },
        {
          "@type": "HowToStep",
          position: 4,
          name: "Export Vector SVG, PNG, ZIP, or A4 Sheet",
          text: "Download lossless vector SVG, 300+ DPI PNG, bulk ZIP archives, or print multi-column A4 sheets at 100% Actual Size.",
          url: `${canonicalUrl}#educational-guide-hub`,
        },
      ],
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graphNodes,
    },
    null,
    2
  );
}

export function getAllIndexableRoutePaths(): string[] {
  return Object.entries(ROUTE_SEO_MAP)
    .filter(([routePath, meta]) => routePath !== "/index.html" && !meta.noindex && (!meta.canonicalPath || meta.canonicalPath === routePath))
    .map(([routePath]) => routePath);
}
