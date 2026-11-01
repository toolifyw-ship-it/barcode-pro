export interface SymbologyFaqItem {
  question: string;
  answer: string;
}

export interface RelatedSymbologyLink {
  label: string;
  path: string;
}

export interface SymbologySeoSpec {
  formatId: string;
  routePath: string;
  shortName: string;
  isoStandard: string;
  characterSet: string;
  checkDigitRule: string;
  recommendedDpi: string;
  primaryUseCase: string;
  sampleData: string;
  tldrSummary: string;
  faqs: SymbologyFaqItem[];
  relatedLinks: RelatedSymbologyLink[];
}

export const SYMBOLOGY_SEO_SPECS: Record<string, SymbologySeoSpec> = {
  "/": {
    formatId: "CODE128",
    routePath: "/",
    shortName: "Multi-Format Barcode & QR Studio",
    isoStandard: "ISO/IEC 15417, 15420 & 18004",
    characterSet: "Full ASCII, Numeric GTIN & UTF-8 2D Payloads",
    checkDigitRule: "Automatic Modulo-10, Modulo-103 & Reed-Solomon",
    recommendedDpi: "300+ DPI Thermal / Vector SVG (Infinite Scale)",
    primaryUseCase: "Retail POS, Amazon FBA, Warehouse SKUs & Smart QR",
    sampleData: "SKU-1002856",
    tldrSummary:
      "Barcoder Pro generates 18+ ISO and GS1 compliant 1D barcodes and 2D QR codes locally in your browser with zero server uploads. Export vector SVG, 300–600 DPI PNG, batch ZIP archives, or A4 sticker sheets completely free for commercial use.",
    faqs: [
      {
        question: "Is Barcoder Pro completely free for commercial retail and Amazon FBA use?",
        answer:
          "Yes. Every barcode and QR code generated on Barcoder Pro is 100% royalty-free for commercial retail packaging, Amazon FBA FNSKU/UPC labels, Flipkart listings, and warehouse logistics with zero watermarks or subscription fees."
      },
      {
        question: "Does Barcoder Pro upload or store my private SKU numbers on external servers?",
        answer:
          "No. All 1D linear barcodes, 2D matrix symbols, and live camera scans execute 100% client-side inside your browser using HTML5 Canvas and WebAssembly-grade JavaScript engines."
      },
      {
        question: "Which barcode format should I choose for retail checkout vs warehouse cartons?",
        answer:
          "Select 12-digit UPC-A (USA/Canada) or 13-digit EAN-13 (International) for retail POS checkout using registered GS1 GTIN numbers. Choose Code 128 or GS1-128 for alphanumeric warehouse SKUs and shipping cartons."
      }
    ],
    relatedLinks: [
      { label: "Code 128 Shipping Generator", path: "/code128-generator" },
      { label: "EAN-13 Retail POS Generator", path: "/ean13-generator" },
      { label: "Bulk CSV & ZIP Creator", path: "/bulk-barcode-generator" },
      { label: "Thermal Print DPI Guide", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/code128-generator": {
    formatId: "CODE128",
    routePath: "/code128-generator",
    shortName: "Code 128",
    isoStandard: "ISO/IEC 15417",
    characterSet: "All 128 ASCII Characters (Subsets A, B & Double-Density C)",
    checkDigitRule: "Mandatory Modulo-103 Weighted Checksum (Auto-Added)",
    recommendedDpi: "203–300 DPI Thermal; Min X-Dimension 0.25 mm (10 mil)",
    primaryUseCase: "Amazon FNSKU, Warehouse Bin SKUs, Parcel & Asset Labels",
    sampleData: "FBA-SKU-2026",
    tldrSummary:
      "Code 128 (ISO/IEC 15417) is a high-density alphanumeric linear barcode encoding all 128 ASCII characters with an automatic Modulo-103 check character. It automatically switches to Subset C for even-length digit pairs, making it the global standard for FNSKU, ERP inventory, and shipping labels.",
    faqs: [
      {
        question: "Can Code 128 encode both uppercase/lowercase letters and numbers?",
        answer:
          "Yes. Code 128 Subset B supports full uppercase and lowercase ASCII letters, digits, and punctuation, while Subset C compresses numeric pairs to cut barcode width nearly in half."
      },
      {
        question: "Can I use Code 128 for Amazon FBA FNSKU product labels?",
        answer:
          "Yes. Amazon FNSKU labels starting with 'X00' use Code 128A/B formatting. Export as vector SVG or high-resolution PNG on white matte thermal labels with at least 2.5 mm quiet zones on left and right edges."
      },
      {
        question: "Why is Code 128 NOT scanned at supermarket retail POS checkouts?",
        answer:
          "Supermarket checkout omnidirectional scanners expect fixed-length GS1 GTIN formats (EAN-13 or UPC-A). Code 128 is engineered for internal SKUs, logistics cartons, courier tracking, and asset management."
      }
    ],
    relatedLinks: [
      { label: "What is Code 128? Full Spec", path: "/blog/what-is-code128" },
      { label: "EAN-13 vs Code 128 Guide", path: "/blog/ean13-vs-code128" },
      { label: "GS1-128 Supply Chain Maker", path: "/gs1-barcode-generator" },
      { label: "Bulk Sequential SKU Creator", path: "/bulk-barcode-generator" }
    ]
  },
  "/code39-generator": {
    formatId: "CODE39",
    routePath: "/code39-generator",
    shortName: "Code 39",
    isoStandard: "ISO/IEC 16388 (ANSI MH10.8M)",
    characterSet: "43 Characters: A–Z, 0–9, Space, and - . $ / + %",
    checkDigitRule: "Self-Checking Discrete Bars (Optional Modulo-43)",
    recommendedDpi: "203+ DPI Industrial Thermal; Wide-to-Narrow Ratio 3:1",
    primaryUseCase: "Automotive AIAG, Defense LOGMARS & Industrial Asset Tags",
    sampleData: "ASSET-4092",
    tldrSummary:
      "Code 39 (ISO/IEC 16388) is a rugged, self-checking industrial 1D barcode encoding uppercase letters A–Z, digits 0–9, and seven special symbols framed by asterisk (*) start/stop characters. It is universally readable by legacy laser wand and long-range warehouse scanners.",
    faqs: [
      {
        question: "Why does Code 39 only accept uppercase letters by default?",
        answer:
          "Standard Code 39 defines 43 character patterns covering uppercase A–Z, digits 0–9, space, and - . $ / + %. Lowercase characters require Code 128 or Extended Code 39."
      },
      {
        question: "Do I need to type the start and stop asterisks (*) manually?",
        answer:
          "No. Barcoder Pro automatically prepends and appends the required ISO/IEC 16388 start/stop asterisk delimiters so your barcode scans reliably without manual formatting."
      },
      {
        question: "When should I choose Code 39 over Code 128?",
        answer:
          "Choose Code 39 when MIL-STD-1189/LOGMARS defense contracts, AIAG automotive part labels, or older fixed-beam industrial laser scanners explicitly mandate discrete Code 39 symbols. For compact labels, Code 128 uses 35–45% less horizontal space."
      }
    ],
    relatedLinks: [
      { label: "Code 128 Compact Alternative", path: "/code128-generator" },
      { label: "Code 93 High-Density Maker", path: "/code93-generator" },
      { label: "Thermal Print DPI Calibration", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/code93-generator": {
    formatId: "CODE93",
    routePath: "/code93-generator",
    shortName: "Code 93",
    isoStandard: "AIM BC5-1995",
    characterSet: "47 Native Characters + Full 128 ASCII Shift Pairs",
    checkDigitRule: "Dual Modulo-47 Check Characters (C and K)",
    recommendedDpi: "300 DPI Thermal Transfer for High-Density PCB/Component Labels",
    primaryUseCase: "Canada Post, Electronic Components & High-Security Inventory",
    sampleData: "PCB-93084",
    tldrSummary:
      "Code 93 is a continuous, high-density enhancement of Code 39 engineered with dual Modulo-47 check characters (C and K) for superior data integrity. It encodes alphanumeric identifiers in roughly 25% less label width than Code 39, fitting tight electronics and postal labels.",
    faqs: [
      {
        question: "How does Code 93 prevent misreads better than Code 39?",
        answer:
          "Code 93 appends two mandatory hidden Modulo-47 check characters ('C' and 'K') before the stop bar, virtually eliminating character substitution errors on curved or partially scuffed labels."
      },
      {
        question: "Are the C and K check characters printed in the human-readable text?",
        answer:
          "No. Per AIM BC5 specification, the C and K check characters are encoded strictly inside the bar pattern for scanner verification while keeping your human-readable part number clean."
      },
      {
        question: "What printer resolution is recommended for compact Code 93 stickers?",
        answer:
          "Because Code 93 uses 9 modules per character with narrower element tolerances, 300 DPI or 600 DPI resin thermal transfer ribbons yield the highest ANSI Grade A scan rates."
      }
    ],
    relatedLinks: [
      { label: "Code 39 Industrial Generator", path: "/code39-generator" },
      { label: "Code 128 Shipping Generator", path: "/code128-generator" },
      { label: "DataMatrix 2D Micro Labels", path: "/datamatrix-generator" }
    ]
  },
  "/ean13-generator": {
    formatId: "EAN13",
    routePath: "/ean13-generator",
    shortName: "EAN-13",
    isoStandard: "ISO/IEC 15420 (GS1 GTIN-13)",
    characterSet: "Numeric Only: 12 Payload Digits + 1 Modulo-10 Check Digit",
    checkDigitRule: "GS1 Modulo-10 (Alternating 1x / 3x Weights)",
    recommendedDpi: "300+ DPI; Nominal Size 37.29 × 25.93 mm (80%–200% Magnification)",
    primaryUseCase: "Global Supermarket POS, Retail Packaging, India (890) & EU Trade",
    sampleData: "890123456789",
    tldrSummary:
      "EAN-13 (ISO/IEC 15420 / GTIN-13) is the international 13-digit retail point-of-sale barcode standard used across Europe, India, Asia-Pacific, and Latin America. Enter 12 numeric digits and Barcoder Pro automatically calculates and appends the exact GS1 Modulo-10 check digit.",
    faqs: [
      {
        question: "What happens if I enter 12 digits vs 13 digits in the EAN-13 generator?",
        answer:
          "If you enter 12 digits, Barcoder Pro automatically computes the 13th GS1 Modulo-10 check digit. If you enter 13 digits, the engine validates and corrects the final check digit so POS laser scanners never reject your label."
      },
      {
        question: "What is the minimum legal print size for a retail EAN-13 barcode?",
        answer:
          "GS1 100% nominal magnification is 37.29 mm wide by 25.93 mm high (0.33 mm X-dimension) with a 3.63 mm left quiet zone and 2.31 mm right quiet zone. Minimum allowed magnification is 80% (29.83 mm wide)."
      },
      {
        question: "Does an EAN-13 prefix like 890 prove a product was manufactured in India?",
        answer:
          "No. The first 3 digits (such as 890 for GS1 India or 500–509 for GS1 UK) indicate which GS1 Member Organization licensed the company prefix, regardless of where the physical item was manufactured."
      }
    ],
    relatedLinks: [
      { label: "What is EAN-13? Complete POS Guide", path: "/blog/what-is-ean13" },
      { label: "GS1 Registration & Prefix Guide", path: "/blog/gs1-guide" },
      { label: "EAN-8 Small Package Generator", path: "/ean8-generator" },
      { label: "UPC-A USA/Canada Retail Maker", path: "/upca-generator" }
    ]
  },
  "/ean8-generator": {
    formatId: "EAN8",
    routePath: "/ean8-generator",
    shortName: "EAN-8",
    isoStandard: "ISO/IEC 15420 (GS1 GTIN-8)",
    characterSet: "Numeric Only: 7 Payload Digits + 1 Modulo-10 Check Digit",
    checkDigitRule: "GS1 Modulo-10 (3x / 1x Right-to-Left Weighting)",
    recommendedDpi: "300+ DPI; Nominal Width 26.73 × 21.31 mm",
    primaryUseCase: "Cosmetics, Pencils, Chewing Gum, Vials & Small Retail Goods",
    sampleData: "55123457",
    tldrSummary:
      "EAN-8 (GTIN-8) is the official compact 8-digit GS1 retail barcode engineered for small consumer packages where a standard EAN-13 symbol would consume more than 25% of the printable surface area. It includes automatic Modulo-10 check-digit verification.",
    faqs: [
      {
        question: "Can I compress any 13-digit EAN-13 number into an 8-digit EAN-8?",
        answer:
          "No. Unlike UPC-E zero-suppression, EAN-8 (GTIN-8) numbers are allocated individually by national GS1 offices specifically for space-constrained packaging."
      },
      {
        question: "How many digits should I enter to generate a valid EAN-8 barcode?",
        answer:
          "Enter your 7-digit GS1 GTIN-8 base number (or full 8 digits); Barcoder Pro automatically calculates and verifies the 8th Modulo-10 check digit."
      },
      {
        question: "Will standard supermarket checkout scanners read EAN-8 automatically?",
        answer:
          "Yes. Every ISO/IEC 15420 compliant retail POS laser and optical imager worldwide decodes EAN-8 natively alongside EAN-13 and UPC-A."
      }
    ],
    relatedLinks: [
      { label: "EAN-13 Standard Retail Generator", path: "/ean13-generator" },
      { label: "UPC-E Compact US Retail Maker", path: "/upce-generator" },
      { label: "Thermal Print Quality & DPI Guide", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/upca-generator": {
    formatId: "UPC",
    routePath: "/upca-generator",
    shortName: "UPC-A",
    isoStandard: "ISO/IEC 15420 (GS1 GTIN-12)",
    characterSet: "Numeric Only: 11 Payload Digits + 1 Modulo-10 Check Digit",
    checkDigitRule: "GS1 Modulo-10 ((Odd × 3) + Even Checksum)",
    recommendedDpi: "300+ DPI; Nominal Size 37.29 × 25.91 mm",
    primaryUseCase: "USA & Canada Retail POS, Walmart, Target & Amazon FBA",
    sampleData: "012345678905",
    tldrSummary:
      "UPC-A (Universal Product Code / GTIN-12) is the mandatory 12-digit retail checkout barcode across the United States and Canada. Enter 11 digits and Barcoder Pro calculates the 12th Modulo-10 check digit automatically, exporting print-ready vector SVG and 300+ DPI PNG graphics.",
    faqs: [
      {
        question: "What is the difference between a 12-digit UPC-A and a 13-digit EAN-13?",
        answer:
          "UPC-A is functionally a subset of EAN-13 with an implicit leading zero ('0'). Adding a leading zero to any 12-digit UPC-A produces its exact 13-digit EAN-13 optical bar pattern."
      },
      {
        question: "Does Amazon FBA accept UPC-A barcodes printed from Barcoder Pro?",
        answer:
          "Yes, provided the underlying 12-digit GTIN is officially licensed from GS1 US (not third-party resellers) and printed clearly with high contrast and unobstructed quiet zones."
      },
      {
        question: "How much white margin (quiet zone) is required around a UPC-A barcode?",
        answer:
          "Leave at least 9 module widths (minimum 2.97 mm / 0.117 inches at 100% magnification) of solid white space on both the left and right sides so guard bars register cleanly."
      }
    ],
    relatedLinks: [
      { label: "What is UPC? US Retail Guide", path: "/blog/what-is-upc" },
      { label: "UPC-E Zero-Suppressed Maker", path: "/upce-generator" },
      { label: "EAN-13 International POS Maker", path: "/ean13-generator" },
      { label: "GS1 Prefix Compliance Guide", path: "/blog/gs1-guide" }
    ]
  },
  "/upce-generator": {
    formatId: "UPCE",
    routePath: "/upce-generator",
    shortName: "UPC-E",
    isoStandard: "ISO/IEC 15420 Zero-Suppressed GTIN-12",
    characterSet: "Numeric Only: 6 Zero-Suppressed Digits (8 Digits with System & Check)",
    checkDigitRule: "Derived from Parent 12-Digit UPC-A Modulo-10 Checksum",
    recommendedDpi: "300+ DPI; Compact Retail Width ~22.11 mm",
    primaryUseCase: "Small North American Cans, Cosmetics & Single-Serve Packs",
    sampleData: "04252614",
    tldrSummary:
      "UPC-E is the official zero-suppressed 6-digit (8-digit full) compact variation of UPC-A for small North American consumer packages. It compresses eligible GS1 company prefixes containing trailing zeros into nearly half the width of a standard UPC-A symbol.",
    faqs: [
      {
        question: "Can every 12-digit UPC-A number be converted into a compact UPC-E?",
        answer:
          "No. Only UPC-A numbers with Number System 0 or 1 and specific blocks of at least four consecutive zeros in the manufacturer/item positions qualify for lossless zero-suppression."
      },
      {
        question: "How do POS scanners verify the check digit on a UPC-E barcode?",
        answer:
          "Retail scanners expand the 6 suppressed digits back into the full 11-digit UPC-A string in memory and validate the Modulo-10 check digit encoded in the UPC-E parity pattern."
      },
      {
        question: "Should I use UPC-E or EAN-8 for small packages sold in the USA?",
        answer:
          "Use UPC-E if your GS1 US company prefix supports zero-suppression, as North American POS databases natively index 12-digit GTIN-12 records."
      }
    ],
    relatedLinks: [
      { label: "UPC-A Full 12-Digit Generator", path: "/upca-generator" },
      { label: "EAN-8 Compact International Maker", path: "/ean8-generator" },
      { label: "What is UPC? Technical Guide", path: "/blog/what-is-upc" }
    ]
  },
  "/itf-generator": {
    formatId: "ITF",
    routePath: "/itf-generator",
    shortName: "ITF / ITF-14",
    isoStandard: "ISO/IEC 16390 (GS1 ITF-14)",
    characterSet: "Even-Length Numeric Digits Only (14 Digits for GS1 ITF-14)",
    checkDigitRule: "Modulo-10 Check Digit Required on 14-Digit GTIN-14",
    recommendedDpi: "203–300 DPI Flexographic Corrugated Print or Thermal Label",
    primaryUseCase: "Outer Corrugated Master Cartons, Case Packs & Warehouse Pallets",
    sampleData: "10012345678902",
    tldrSummary:
      "Interleaved 2 of 5 (ITF / ISO/IEC 16390) encodes numeric pairs simultaneously—one digit in the five dark bars and the second digit in the five interleaved white spaces. Its wide tolerances make ITF-14 the global standard for direct printing on brown corrugated cardboard cartons.",
    faqs: [
      {
        question: "Why must Interleaved 2 of 5 (ITF) always contain an even number of digits?",
        answer:
          "Because ITF pairs every two digits together (first digit in bars, second digit in spaces). If you have an odd-length number, prepend a leading '0' or use 14-digit GS1 ITF-14 formatting."
      },
      {
        question: "What is the purpose of thick bearer bars around an ITF-14 carton barcode?",
        answer:
          "Thick rectangular bearer bars equalize printing plate pressure during flexographic corrugated cardboard printing and prevent partial angled laser scans from producing short-read errors."
      },
      {
        question: "What does the 1st digit (Packaging Indicator) mean in a 14-digit ITF-14?",
        answer:
          "Digits 1 through 8 indicate different packaging hierarchy levels (such as inner pack vs 24-unit master case), digit 9 indicates variable-measure cartons, and digits 2–13 carry the inner item GTIN."
      }
    ],
    relatedLinks: [
      { label: "GS1-128 Pallet & Batch Maker", path: "/gs1-barcode-generator" },
      { label: "Code 128 Carton SKU Generator", path: "/code128-generator" },
      { label: "GS1 Compliance Step-by-Step", path: "/blog/gs1-guide" }
    ]
  },
  "/msi-generator": {
    formatId: "MSI",
    routePath: "/msi-generator",
    shortName: "MSI Plessey",
    isoStandard: "MSI Data Corp / Modified Plessey",
    characterSet: "Numeric Digits Only (0–9, Variable Length)",
    checkDigitRule: "Modulo-10 (Luhn) Single or Modulo-10/11 Checksum",
    recommendedDpi: "203–300 DPI Thermal Shelf Edge Tag Printers",
    primaryUseCase: "Supermarket Shelf Edge Strips, Warehouse Racks & Tool Cribs",
    sampleData: "4098210",
    tldrSummary:
      "MSI Plessey is a continuous numeric-only linear symbology widely deployed on supermarket shelf-edge restocking strips, warehouse bin locations, and industrial storage totes. It uses binary pulse-width modulation with Luhn Modulo-10 error detection for fast handheld terminal scanning.",
    faqs: [
      {
        question: "Can MSI Plessey barcodes be scanned at customer retail checkout lanes?",
        answer:
          "No. MSI Plessey is strictly an internal inventory and shelf-edge replenishment barcode read by store staff handheld scanners, not consumer POS checkout systems."
      },
      {
        question: "Can I include letters or hyphens in an MSI Plessey barcode?",
        answer:
          "No. MSI Plessey supports numeric digits 0–9 only. If your bin locations contain aisle letters like 'A04-12', switch to Code 128 or Code 39."
      },
      {
        question: "What maximum digit length is recommended for MSI Plessey labels?",
        answer:
          "Keep MSI Plessey strings at 12–15 digits or fewer so the symbol fits standard 1.25-inch shelf channels with crisp quiet zones."
      }
    ],
    relatedLinks: [
      { label: "Code 128 Alphanumeric Bin Labels", path: "/code128-generator" },
      { label: "Codabar Library & Lab Generator", path: "/codabar-generator" },
      { label: "Bulk Sequential Bin Label Maker", path: "/bulk-barcode-generator" }
    ]
  },
  "/pharmacode-generator": {
    formatId: "PHARMACODE",
    routePath: "/pharmacode-generator",
    shortName: "Pharmacode",
    isoStandard: "Laetus Pharmaceutical Binary Packing Control",
    characterSet: "Single Integer from 3 to 131070",
    checkDigitRule: "Positional Binary Bar-Width Encoding (Thick = 2n, Thin = n)",
    recommendedDpi: "300–600 DPI Offset Folding Carton Press",
    primaryUseCase: "Pharmaceutical Blister Cartons, Leaflets & High-Speed Packaging Lines",
    sampleData: "12548",
    tldrSummary:
      "Pharmacode (Pharmaceutical Binary Code) encodes integers between 3 and 131,070 directly into sequences of thin and thick parallel bars without start or stop characters. High-speed optical Luminescence/Laetus sensors verify every medicine carton, leaflet, and tube in milliseconds to prevent packaging mix-ups.",
    faqs: [
      {
        question: "Why does Pharmacode only accept integers between 3 and 131070?",
        answer:
          "Pharmacode encodes numbers using positional powers of 2 from 2 to 16 bars rather than decimal digits, giving a mathematical domain of 3 (two thin bars) up to 131,070 (sixteen thick bars)."
      },
      {
        question: "Can Pharmacode be printed in colors other than black?",
        answer:
          "Yes, pharmaceutical folding cartons often print Pharmacode using existing spot packaging inks, provided the inline optical scanner light wavelength contrasts strongly against the white board substrate."
      },
      {
        question: "Does Pharmacode replace GS1 DataMatrix on prescription drug packages?",
        answer:
          "No. Pharmacode is an internal factory packaging-line verification code on carton flaps, whereas 2D GS1 DataMatrix carries public serialization, lot, and expiry data under DSCSA/EU FMD laws."
      }
    ],
    relatedLinks: [
      { label: "DataMatrix 2D Medical UDI Maker", path: "/datamatrix-generator" },
      { label: "GS1-128 Batch & Expiry Maker", path: "/gs1-barcode-generator" },
      { label: "Print Quality & Ink Bleed Guide", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/codabar-generator": {
    formatId: "CODABAR",
    routePath: "/codabar-generator",
    shortName: "Codabar",
    isoStandard: "ANSI/AIM BC3-1995 (NW-7)",
    characterSet: "Digits 0–9, Symbols (- $ : / . +) & Start/Stop A, B, C, D",
    checkDigitRule: "Discrete Self-Checking 7-Element Characters",
    recommendedDpi: "203+ DPI Thermal, Dot-Matrix or Sequential Numbering Stamp",
    primaryUseCase: "ISBT Legacy Blood Banks, Public Libraries, FedEx Airbills & Labs",
    sampleData: "A4015692B",
    tldrSummary:
      "Codabar (NW-7 / ANSI BC3) is a discrete, self-checking numeric and symbol barcode wrapped in start/stop characters A, B, C, or D. Engineered with generous inter-character tolerances, it remains trusted across public library patron cards, clinical specimen tubes, and legacy blood-bank workflows.",
    faqs: [
      {
        question: "Which start and stop letters are valid in Codabar?",
        answer:
          "Codabar requires an uppercase start character and stop character chosen from A, B, C, or D (for example, 'A123456B'). Libraries commonly use A...A or A...B."
      },
      {
        question: "Why is Codabar also called NW-7?",
        answer:
          "Each Codabar character consists of 7 elements (4 bars and 3 spaces) using Narrow (N) and Wide (W) widths, giving rise to the industrial alias NW-7."
      },
      {
        question: "Can I generate hundreds of sequential library Codabar barcodes at once?",
        answer:
          "Yes. Open the Bulk Barcode Generator, select Codabar, set prefix 'A', numeric padding, and suffix 'B' to export up to hundreds of sequential library labels in one ZIP or A4 PDF."
      }
    ],
    relatedLinks: [
      { label: "Bulk Library Sticker Creator", path: "/bulk-barcode-generator" },
      { label: "Code 128 Modern Asset Maker", path: "/code128-generator" },
      { label: "MSI Plessey Shelf Inventory", path: "/msi-generator" }
    ]
  },
  "/gs1-barcode-generator": {
    formatId: "GS1_128",
    routePath: "/gs1-barcode-generator",
    shortName: "GS1-128",
    isoStandard: "ISO/IEC 15417 + GS1 General Specifications",
    characterSet: "GS1 Application Identifiers (AI) + FNC1 Function Prefix",
    checkDigitRule: "Modulo-103 Symbol Checksum + Modulo-10 on GTIN/SSCC Fields",
    recommendedDpi: "203–300 DPI 4×6 Thermal Logistics Label Printers",
    primaryUseCase: "SSCC-18 Pallets, Cold-Chain Lot/Batch (10) & Expiry Date (17) Labels",
    sampleData: "(01)09501101530003(17)281231(10)BATCH42",
    tldrSummary:
      "GS1-128 builds on Code 128 by injecting a mandatory FNC1 start character and standardized Application Identifiers—such as (00) SSCC-18 pallet IDs, (01) GTIN-14, (17) expiration dates, and (10) batch numbers—into a single machine-parsable supply chain label.",
    faqs: [
      {
        question: "How is GS1-128 different from a regular Code 128 barcode?",
        answer:
          "While both share ISO/IEC 15417 bar patterns, GS1-128 encodes a special non-printable FNC1 character immediately after the Start code so warehouse WMS scanners parse parenthesized Application Identifiers like (01), (17), and (10)."
      },
      {
        question: "Should I put variable-length fields like (10) Batch Number at the end?",
        answer:
          "Yes! Placing variable-length Application Identifiers such as (10) Batch/Lot or (21) Serial Number at the very end of the string avoids needing extra FNC1 group separator characters."
      },
      {
        question: "Are the parentheses around (01) and (17) encoded inside the bars?",
        answer:
          "No. Parentheses appear only in the human-readable text below the barcode for visual clarity; compliant GS1-128 encoders strip parentheses from the optical bar payload automatically."
      }
    ],
    relatedLinks: [
      { label: "GS1 Compliance Step-by-Step Guide", path: "/blog/gs1-guide" },
      { label: "ITF-14 Outer Carton Generator", path: "/itf-generator" },
      { label: "Code 128 Standard SKU Maker", path: "/code128-generator" },
      { label: "DataMatrix 2D GS1 UDI Maker", path: "/datamatrix-generator" }
    ]
  },
  "/isbn-generator": {
    formatId: "ISBN",
    routePath: "/isbn-generator",
    shortName: "ISBN Bookland",
    isoStandard: "ISO 2108 / Bookland EAN-13 (978 & 979 Prefixes)",
    characterSet: "13-Digit ISBN Beginning with 978 or 979",
    checkDigitRule: "GS1 Modulo-10 Check Digit (ISBN-13 Standard)",
    recommendedDpi: "600 DPI / Vector SVG for Commercial Book Cover PDFs",
    primaryUseCase: "Print Books, KDP Paperbacks, Textbooks & Academic Journals",
    sampleData: "9780306406157",
    tldrSummary:
      "ISBN barcodes encode your official 13-digit International Standard Book Number (ISO 2108) using the Bookland EAN-13 structure starting with prefix 978 or 979. Export lossless vector SVG or PDF graphics to drop directly into Adobe InDesign, Affinity, or Amazon KDP back-cover layouts.",
    faqs: [
      {
        question: "Can I convert an older 10-digit ISBN into a 13-digit ISBN barcode?",
        answer:
          "Yes. Remove the old 10th Modulo-11 check character, prepend '978' to the first 9 digits, and enter those 12 digits—Barcoder Pro computes the new Modulo-10 ISBN-13 check digit automatically."
      },
      {
        question: "Does generating an ISBN barcode register my book title automatically?",
        answer:
          "No. You must obtain your official 13-digit ISBN from your national ISBN agency (such as Bowker in the US, Nielsen in the UK, or Raja Rammohun Roy National Agency in India) before generating the cover barcode."
      },
      {
        question: "Which file format should book designers use for back-cover printing?",
        answer:
          "Always export Vector SVG or PDF with pure black bars (#000000) on a solid white box so offset and print-on-demand presses render razor-sharp edges at 1200–2400 DPI."
      }
    ],
    relatedLinks: [
      { label: "EAN-13 Retail Barcode Guide", path: "/blog/what-is-ean13" },
      { label: "EAN-13 Product Generator", path: "/ean13-generator" },
      { label: "Print DPI & Vector Export Guide", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/postnet-generator": {
    formatId: "POSTNET",
    routePath: "/postnet-generator",
    shortName: "POSTNET",
    isoStandard: "USPS Postal Numeric Encoding Technique",
    characterSet: "Numeric ZIP (5), ZIP+4 (9), or Delivery Point (11 Digits)",
    checkDigitRule: "Modulo-10 Sum-of-Digits Check Character",
    recommendedDpi: "300 DPI Inkjet / Laser Envelope & Mailpiece Addressing",
    primaryUseCase: "Automated Mail Sorting, Reply Envelopes & Bulk Direct Mail",
    sampleData: "902105432",
    tldrSummary:
      "POSTNET encodes 5-digit ZIP, 9-digit ZIP+4, or 11-digit delivery-point routing numbers using height-modulated full and half tall bars rather than variable bar widths. A framing tall bar at each end and an automatic Modulo-10 check digit enable high-speed optical mail-sorter routing.",
    faqs: [
      {
        question: "How many digits should I enter for a valid POSTNET barcode?",
        answer:
          "Enter a 5-digit ZIP code, a 9-digit ZIP+4 code (without hyphens), or an 11-digit Delivery Point code. Barcoder Pro automatically calculates the Modulo-10 check digit and framing bars."
      },
      {
        question: "Why are POSTNET bars different heights instead of different widths?",
        answer:
          "Each POSTNET digit is represented by five constant-width bars—exactly two full-height bars and three half-height bars (2-of-5 height modulation)—making it resilient to envelope ink spread."
      },
      {
        question: "Where should a POSTNET barcode be positioned on a business envelope?",
        answer:
          "Place it either inside the address block above/below the recipient street address or in the lower-right barcode clear zone with at least 3.2 mm horizontal clearance."
      }
    ],
    relatedLinks: [
      { label: "PDF417 2D Postage & Transport", path: "/pdf417-generator" },
      { label: "Code 128 Parcel Tracking Maker", path: "/code128-generator" },
      { label: "Bulk Mailing Batch Generator", path: "/bulk-barcode-generator" }
    ]
  },
  "/qr-code-generator": {
    formatId: "QR",
    routePath: "/qr-code-generator",
    shortName: "QR Code Studio",
    isoStandard: "ISO/IEC 18004",
    characterSet: "Up to 4,296 Alphanumeric / 2,953 UTF-8 Bytes (URLs, UPI, Wi-Fi, vCard)",
    checkDigitRule: "Reed-Solomon Error Correction (Levels L 7%, M 15%, Q 25%, H 30%)",
    recommendedDpi: "300+ DPI Print or SVG; Minimum Print Size 20 × 20 mm (0.8 in)",
    primaryUseCase: "UPI Payments, Guest Wi-Fi, Restaurant Menus, Packaging & vCards",
    sampleData: "https://example.com",
    tldrSummary:
      "QR Code (ISO/IEC 18004) is a 2D matrix barcode with three corner finder patterns and Reed-Solomon error recovery up to 30% (Level H). Barcoder Pro creates permanent, non-expiring static QR codes for URLs, India UPI payments, Wi-Fi login, WhatsApp chat, and vCards with custom center logos.",
    faqs: [
      {
        question: "Do QR codes generated on Barcoder Pro ever expire or have scan limits?",
        answer:
          "Never. Barcoder Pro generates 100% direct static QR codes with zero redirect servers. As long as your destination URL, UPI ID, or Wi-Fi password remains active, your printed QR code works forever."
      },
      {
        question: "How can I safely place my brand logo inside the center of a QR code?",
        answer:
          "Set Error Correction to Level H (30% recovery) and keep logo size between 15% and 22%. Reed-Solomon math reconstructs the covered center modules so phone cameras still scan instantly."
      },
      {
        question: "Why does an inverted white-on-black QR code sometimes fail to scan?",
        answer:
          "Many camera decoders expect dark foreground modules surrounded by a bright 4-module quiet zone. Always keep foreground bars noticeably darker than the background (at least 4:1 contrast ratio)."
      }
    ],
    relatedLinks: [
      { label: "1D Barcode vs 2D QR Code Guide", path: "/blog/barcode-vs-qr-code" },
      { label: "Camera Scanning Best Practices", path: "/blog/barcode-scanner-app-guide" },
      { label: "Live Camera QR & Barcode Scanner", path: "/barcode-scanner" },
      { label: "Saved Branded QR Projects Vault", path: "/saved-projects" }
    ]
  },
  "/pdf417-generator": {
    formatId: "PDF417",
    routePath: "/pdf417-generator",
    shortName: "PDF417",
    isoStandard: "ISO/IEC 15438",
    characterSet: "Up to 1,850 Text Characters or 2,710 Numeric Digits per Symbol",
    checkDigitRule: "Reed-Solomon Error Correction (Security Levels 0–8)",
    recommendedDpi: "300 DPI Thermal / Laser; Aspect Ratio 3:1 Row-to-Module Height",
    primaryUseCase: "IATA Boarding Passes, AAMVA IDs, Customs Manifests & ShippingBills",
    sampleData: "MANIFEST-ID:99402|QTY:48|DEST:BLR",
    tldrSummary:
      "PDF417 (Portable Data File 417 / ISO/IEC 15438) is a high-capacity stacked linear 2D barcode capable of storing over 1.1 kilobytes of offline structured data—such as airline BCBP boarding passes, driver license records, and multi-field customs manifests—readable by both 2D imagers and sweeping laser scanners.",
    faqs: [
      {
        question: "Does PDF417 require a PDF reader or Adobe Acrobat to decode?",
        answer:
          "No. In PDF417, 'PDF' stands for 'Portable Data File' and '417' means each codeword consists of 4 bars and 4 spaces across 17 modules—it has no relation to Adobe PDF documents."
      },
      {
        question: "Why is PDF417 wider and rectangular compared to square QR codes?",
        answer:
          "PDF417 stacks 3 to 90 miniature linear rows vertically between left and right row-indicator columns, fitting wide rectangular boarding passes, ID card backs, and packing slips cleanly."
      },
      {
        question: "Can PDF417 survive smudging or folding on paper shipping manifests?",
        answer:
          "Yes. Built-in Reed-Solomon error correction codewords allow 2D area imagers to recover complete manifest records even when portions of the label are creased or scratched."
      }
    ],
    relatedLinks: [
      { label: "Aztec 2D Boarding Pass Maker", path: "/aztec-generator" },
      { label: "DataMatrix 2D Compact Maker", path: "/datamatrix-generator" },
      { label: "1D vs 2D Symbology Comparison", path: "/blog/barcode-vs-qr-code" }
    ]
  },
  "/datamatrix-generator": {
    formatId: "DATAMATRIX",
    routePath: "/datamatrix-generator",
    shortName: "DataMatrix",
    isoStandard: "ISO/IEC 16022 (ECC 200)",
    characterSet: "Up to 2,335 Alphanumeric or 3,116 Numeric Characters",
    checkDigitRule: "ECC 200 Reed-Solomon Spatial Error Correction",
    recommendedDpi: "300–600 DPI Thermal Transfer or Direct Part Laser Marking (DPM)",
    primaryUseCase: "FDA/EU Medical UDI, Surgical Instruments, Pharma & Micro-PCBs",
    sampleData: "01089012345678931729123110LOT88",
    tldrSummary:
      "DataMatrix ECC 200 (ISO/IEC 16022) is an ultra-compact 2D matrix barcode identifiable by its solid L-shaped finder border and alternating dashed clock track. Capable of legible marking down to 2 × 2 mm, it is the mandated standard for medical device UDI, pharma serialization, and microelectronics.",
    faqs: [
      {
        question: "Why is DataMatrix preferred over QR Code on surgical tools and microchips?",
        answer:
          "DataMatrix requires only a 10×10 module minimum grid (vs 21×21 for QR Code) and a 1-module quiet zone, storing high-density serials on 2–3 mm surfaces via laser etching or dot-peen marking."
      },
      {
        question: "What does ECC 200 mean in DataMatrix specifications?",
        answer:
          "ECC 200 is the universal ISO/IEC 16022 version of DataMatrix using Galois-field Reed-Solomon error correction, capable of decoding symbols with up to 30% surface wear."
      },
      {
        question: "How much quiet zone margin is required around a DataMatrix symbol?",
        answer:
          "Leave at least 1 full module width (2 modules recommended for paper labels) of clean, high-contrast border completely surrounding all four sides of the L-finder pattern."
      }
    ],
    relatedLinks: [
      { label: "Pharmacode Packing Line Maker", path: "/pharmacode-generator" },
      { label: "GS1-128 Supply Chain Maker", path: "/gs1-barcode-generator" },
      { label: "QR Code Studio", path: "/qr-code-generator" }
    ]
  },
  "/aztec-generator": {
    formatId: "AZTEC",
    routePath: "/aztec-generator",
    shortName: "Aztec Code",
    isoStandard: "ISO/IEC 24778",
    characterSet: "Up to 3,067 Alphanumeric or 3,832 Numeric Characters",
    checkDigitRule: "Configurable Reed-Solomon Error Correction (Default ~23%)",
    recommendedDpi: "Mobile OLED/LCD Screens or 300 DPI Thermal Ticket Printers",
    primaryUseCase: "UIC Rail e-Tickets, IATA Mobile Boarding Passes & Transit Gates",
    sampleData: "TKT-UIC-2026-BER-9941",
    tldrSummary:
      "Aztec Code (ISO/IEC 24778) is a 2D matrix symbology built outward around a central square bullseye finder pattern. Because it requires zero surrounding quiet zone and resists perspective distortion on phone screens, it powers European UIC railway tickets and airline mobile boarding passes.",
    faqs: [
      {
        question: "Does an Aztec barcode really work without a white quiet zone border?",
        answer:
          "Yes! Optical scanners lock onto the concentric square bullseye at the exact center of the Aztec symbol rather than outer edges, allowing edge-to-edge printing on tight thermal ticket stock."
      },
      {
        question: "Why do airlines and rail networks choose Aztec for mobile wallet passes?",
        answer:
          "Aztec decodes rapidly at any 360-degree rotation even when smartphone screens have glare, cracked glass, or tight UI borders flush against the symbol."
      },
      {
        question: "Can our built-in browser camera scanner verify Aztec codes?",
        answer:
          "Yes. Switch to the Camera Barcode Scanner tab to test and decode Aztec, QR, DataMatrix, PDF417, and 1D retail barcodes locally."
      }
    ],
    relatedLinks: [
      { label: "PDF417 Paper Boarding Pass Maker", path: "/pdf417-generator" },
      { label: "QR Code Mobile Ticket Maker", path: "/qr-code-generator" },
      { label: "Live Camera Ticket Scanner", path: "/barcode-scanner" }
    ]
  },
  "/bulk-barcode-generator": {
    formatId: "CODE128",
    routePath: "/bulk-barcode-generator",
    shortName: "Bulk Batch Barcode & ZIP Studio",
    isoStandard: "Multi-Standard Batch Engine (18+ Symbologies)",
    characterSet: "CSV/TSV Upload, Pasted Lists & Sequential Ranges (0001–1000+)",
    checkDigitRule: "Auto Modulo-10 / Modulo-103 Per Selected Symbology",
    recommendedDpi: "300+ DPI PNG ZIP Archive & Calibrated A4 Sticker Sheet PDF",
    primaryUseCase: "Warehouse Rack Rollouts, Seasonal Retail Catalogs & Library Tagging",
    sampleData: "PROD-0001",
    tldrSummary:
      "Barcoder Pro's Bulk Batch Generator converts sequential SKU ranges (such as PROD-0001 to PROD-0250) or uploaded CSV spreadsheets into hundreds of individual PNG barcodes bundled inside a single client-side ZIP archive or multi-column A4 printable sticker sheet.",
    faqs: [
      {
        question: "Are my uploaded CSV SKU spreadsheets ever sent to an external server?",
        answer:
          "Never. CSV parsing, canvas barcode rendering, and JSZip archive compression happen 100% locally in your browser's RAM—keeping unreleased product catalogs completely confidential."
      },
      {
        question: "Does sequential bulk generation calculate EAN-13 and UPC-A check digits?",
        answer:
          "Yes. When EAN-13, EAN-8, UPC-A, or ISBN is selected in Sequential Range mode, every generated item automatically receives its mathematically valid GS1 Modulo-10 check digit."
      },
      {
        question: "How can I print bulk barcodes onto Avery or A4 self-adhesive label sheets?",
        answer:
          "Use the A4 Label Printing Wizard to configure columns, rows, margins, and human-readable captions, then print at 100% Actual Size ('Fit to Page' disabled)."
      }
    ],
    relatedLinks: [
      { label: "Single Barcode & QR Studio", path: "/" },
      { label: "Saved SKU Projects Vault", path: "/saved-projects" },
      { label: "Thermal & A4 Print DPI Guide", path: "/blog/print-quality-dpi-guide" }
    ]
  },
  "/barcode-scanner": {
    formatId: "CODE128",
    routePath: "/barcode-scanner",
    shortName: "Online Camera Barcode & QR Scanner",
    isoStandard: "1D Linear & 2D Matrix Optical Decoder",
    characterSet: "Decodes Code 128, EAN-13, UPC-A, QR, DataMatrix, PDF417 & Aztec",
    checkDigitRule: "Hardware/Optical Checksum Verification Before Output",
    recommendedDpi: "Live Webcam / Smartphone Camera or Uploaded Image File",
    primaryUseCase: "Pre-Print Sample Verification, Warehouse Audits & Instant QR Inspection",
    sampleData: "8901234567890",
    tldrSummary:
      "Verify printed barcode labels and inspect QR code payloads directly from your smartphone camera, laptop webcam, or local image files. All optical decoding executes locally inside your browser with zero video recording or cloud transmission.",
    faqs: [
      {
        question: "Is my camera feed recorded or transmitted anywhere while scanning?",
        answer:
          "No. Video frames are analyzed in transient browser memory solely to detect barcode patterns and are discarded immediately when you stop the camera."
      },
      {
        question: "Why should I test-scan one printed sample before running 1,000 labels?",
        answer:
          "Test-scanning a physical sample verifies that thermal printhead heat, ink spread, contrast, and quiet-zone margins produce instant first-pass reads on real optics."
      },
      {
        question: "Can I scan a barcode screenshot saved on my computer or phone?",
        answer:
          "Yes. Upload an image file or point your camera at a printed label under even, glare-free lighting held 10–20 cm from the lens."
      }
    ],
    relatedLinks: [
      { label: "Camera Scanning Optics Guide", path: "/blog/barcode-scanner-app-guide" },
      { label: "Single Barcode Studio", path: "/" },
      { label: "QR Code Studio", path: "/qr-code-generator" }
    ]
  }
};

export function getSymbologySeoSpec(path: string, fallbackFormatId?: string): SymbologySeoSpec | null {
  const normalized =
    path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path || "/";

  if (normalized === "/upc-generator") {
    return SYMBOLOGY_SEO_SPECS["/upca-generator"];
  }

  if (SYMBOLOGY_SEO_SPECS[normalized]) {
    return SYMBOLOGY_SEO_SPECS[normalized];
  }

  if (fallbackFormatId) {
    const byFormat = Object.values(SYMBOLOGY_SEO_SPECS).find(
      (item) => item.formatId === fallbackFormatId && item.routePath !== "/"
    );
    if (byFormat) return byFormat;
  }

  return null;
}
