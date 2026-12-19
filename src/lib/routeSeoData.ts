export interface RouteMetadata {
  title: string;
  description: string;
  type?: "website" | "article";
  category?: string;
  breadcrumbLabel?: string;
  canonicalPath?: string;
  noindex?: boolean;
}

export const ROUTE_SEO_MAP: Record<string, RouteMetadata> = {
  "/": {
    title: "Free Barcode & QR Code Generator Online - Barcoder Pro",
    description:
      "Generate 18+ commercial barcodes (Code 128, EAN-13, UPC-A) and custom QR codes online free with zero tracking, vector SVG export, bulk ZIP & camera scanner.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Home"
  },
  "/code128-generator": {
    title: "Free Code 128 Barcode Generator Online - Barcoder Pro",
    description:
      "Generate high-density ISO/IEC 15417 Code 128 shipping, Amazon FNSKU, and SKU barcodes instantly. Free vector SVG, PDF, and 300+ DPI PNG export privately.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Code 128 Generator"
  },
  "/code39-generator": {
    title: "Free Code 39 Industrial Barcode Generator - Barcoder Pro",
    description:
      "Generate ISO/IEC 16388 Code 39 industrial barcodes for defense LOGMARS, automotive AIAG, and warehouse asset tracking in crisp vector SVG and 300 DPI PNG.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Code 39 Generator"
  },
  "/code93-generator": {
    title: "Free Code 93 High-Density Barcode Generator - Barcoder Pro",
    description:
      "Create compact, dual Modulo-47 checksum Code 93 logistics, postal, and electronic PCB component barcodes online with instant vector SVG and PNG download.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Code 93 Generator"
  },
  "/ean13-generator": {
    title: "Free EAN-13 Retail Barcode Generator Online - Barcoder Pro",
    description:
      "Generate GS1-compliant 13-digit EAN-13 product barcodes with automatic Modulo-10 checksum calculation for global supermarket POS retail and Amazon FBA.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "EAN-13 Generator"
  },
  "/ean8-generator": {
    title: "Free EAN-8 Compact Retail Barcode Generator - Barcoder Pro",
    description:
      "Create GS1 8-digit EAN-8 retail barcodes with automatic Modulo-10 check digits for small consumer packaging, cosmetics, vials, and confectionery items.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "EAN-8 Generator"
  },
  "/upca-generator": {
    title: "Free UPC-A Retail Barcode Generator Online - Barcoder Pro",
    description:
      "Create GS1-compliant 12-digit USA and Canada retail POS barcodes with automatic Modulo-10 check digits in high-resolution 300+ DPI PNG, PDF, and vector SVG.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "UPC-A Generator"
  },
  "/upc-generator": {
    title: "Free UPC-A Retail Barcode Generator Online - Barcoder Pro",
    description:
      "Create GS1-compliant 12-digit USA and Canada retail POS barcodes with automatic Modulo-10 check digits in high-resolution 300+ DPI PNG, PDF, and vector SVG.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "UPC-A Generator",
    canonicalPath: "/upca-generator"
  },
  "/upce-generator": {
    title: "Free UPC-E Zero-Suppressed Barcode Generator - Barcoder Pro",
    description:
      "Generate compact zero-suppressed UPC-E retail barcodes for small North American consumer packages and cans with automatic Modulo-10 checksum verification.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "UPC-E Generator"
  },
  "/itf-generator": {
    title: "Free ITF-14 & Interleaved 2 of 5 Generator - Barcoder Pro",
    description:
      "Generate ISO/IEC 16390 Interleaved 2 of 5 (ITF-14) corrugated carton and master case shipping barcodes calibrated for industrial warehouse laser scanners.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "ITF-14 Generator"
  },
  "/msi-generator": {
    title: "Free MSI Plessey Inventory Barcode Generator - Barcoder Pro",
    description:
      "Create continuous MSI Plessey numeric barcodes with Luhn Modulo-10 verification for supermarket shelf-edge strips, warehouse bins, and tool storage racks.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "MSI Plessey Generator"
  },
  "/pharmacode-generator": {
    title: "Free Pharmacode Pharmaceutical Barcode Maker - Barcoder Pro",
    description:
      "Generate Laetus Pharmacode binary control barcodes (integers 3 to 131070) for pharmaceutical folding cartons, leaflets, and automated packing lines.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Pharmacode Generator"
  },
  "/codabar-generator": {
    title: "Free Codabar Library & Blood Bank Generator - Barcoder Pro",
    description:
      "Create discrete self-checking Codabar (NW-7) barcodes with A/B/C/D delimiters for clinical laboratories, blood banks, public libraries, and airbills.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Codabar Generator"
  },
  "/gs1-barcode-generator": {
    title: "Free GS1-128 Supply Chain Barcode Maker - Barcoder Pro",
    description:
      "Generate compliant GS1-128 logistics barcodes with Application Identifiers for SSCC-18 pallets, GTIN-14 cartons, batch lots, and expiry dates online free.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "GS1-128 Generator"
  },
  "/isbn-generator": {
    title: "Free ISBN Book Barcode Generator Online - Barcoder Pro",
    description:
      "Create print-ready Bookland EAN-13 (978/979) ISBN barcodes in lossless vector SVG and PDF for authors, KDP paperbacks, publishers, and academic journals.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "ISBN Book Generator"
  },
  "/postnet-generator": {
    title: "Free POSTNET Postal Mail Barcode Generator - Barcoder Pro",
    description:
      "Generate height-modulated USPS POSTNET 5-digit ZIP, ZIP+4, and delivery-point postal routing barcodes with Modulo-10 check digits for bulk mailings.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "POSTNET Generator"
  },
  "/qr-code-generator": {
    title: "Free QR Code Generator (Logo, Wi-Fi, UPI) - Barcoder Pro",
    description:
      "Create permanent, non-expiring static QR codes for URLs, Guest Wi-Fi, UPI payments, WhatsApp chat, and vCards with center logo branding and SVG export.",
    type: "website",
    category: "MarketingApplication",
    breadcrumbLabel: "QR Code Studio"
  },
  "/pdf417-generator": {
    title: "Free PDF417 2D Transport Barcode Generator - Barcoder Pro",
    description:
      "Create ISO/IEC 15438 stacked 2D PDF417 barcodes with Reed-Solomon recovery for boarding passes, AAMVA IDs, customs manifests, and shipping bills.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "PDF417 Generator"
  },
  "/datamatrix-generator": {
    title: "Free DataMatrix 2D Micro Barcode Generator - Barcoder Pro",
    description:
      "Generate high-density ISO/IEC 16022 ECC 200 DataMatrix 2D codes for FDA/EU medical UDI labels, surgical instruments, pharmaceuticals, and microelectronics.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "DataMatrix Generator"
  },
  "/aztec-generator": {
    title: "Free Aztec 2D Transit & Ticket Barcode Maker - Barcoder Pro",
    description:
      "Generate compact ISO/IEC 24778 Aztec 2D matrix codes requiring zero quiet zone—ideal for UIC rail e-tickets, airline boarding passes, and mobile wallets.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Aztec Generator"
  },
  "/barcode-scanner": {
    title: "Free Online Camera Barcode & QR Scanner - Barcoder Pro",
    description:
      "Scan and decode 1D retail barcodes and 2D QR, DataMatrix, PDF417, or Aztec codes from your phone camera or local image files with 100% browser privacy.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Camera Barcode Scanner"
  },
  "/bulk-barcode-generator": {
    title: "Free Bulk Barcode & QR Batch ZIP Creator - Barcoder Pro",
    description:
      "Generate hundreds of sequential SKU or CSV spreadsheet barcodes at once and export as a client-side ZIP archive or calibrated A4 printable sticker sheets.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Bulk Barcode Generator"
  },
  "/saved-projects": {
    title: "Saved Barcode Projects & Favorites Vault - Barcoder Pro",
    description:
      "Manage, search, pin, and re-export your recurring retail SKU barcodes and custom branded QR code configurations locally offline inside your browser vault.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Saved Projects Vault"
  },
  "/favorites": {
    title: "Saved Barcode Projects & Favorites Vault - Barcoder Pro",
    description:
      "Manage, search, pin, and re-export your recurring retail SKU barcodes and custom branded QR code configurations locally offline inside your browser vault.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Saved Projects Vault",
    canonicalPath: "/saved-projects"
  },
  "/blog": {
    title: "Barcode & GS1 Engineering Guides Blog - Barcoder Pro",
    description:
      "Practical engineering tutorials on Code 128 subsets, EAN-13 Modulo-10 checksums, UPC retail standards, thermal printer DPI calibration, and GS1 compliance.",
    type: "website",
    category: "EducationalGuide",
    breadcrumbLabel: "Engineering Blog"
  },
  "/blog/what-is-code128": {
    title: "What is Code 128 Barcode? Industry Guide - Barcoder Pro",
    description:
      "Complete ISO/IEC 15417 specification of Code 128 barcodes: character subsets A/B/C, Modulo-103 check digits, Amazon FNSKU rules, and warehouse standards.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "What is Code 128?"
  },
  "/blog/what-is-ean13": {
    title: "What is EAN-13 Barcode? Retail POS Guide - Barcoder Pro",
    description:
      "Discover the structure of international 13-digit EAN-13 product barcodes, GS1 company prefixes, quiet-zone dimensions, and Modulo-10 check-digit math.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "What is EAN-13?"
  },
  "/blog/what-is-upc": {
    title: "What is UPC Barcode? US Retail Standard - Barcoder Pro",
    description:
      "Understand 12-digit UPC-A and zero-suppressed UPC-E retail barcodes, exact differences with EAN-13, GS1 US licensing, and Amazon FBA packaging rules.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "What is UPC?"
  },
  "/blog/barcode-vs-qr-code": {
    title: "1D Linear Barcodes vs 2D QR Codes Guide - Barcoder Pro",
    description:
      "Technical comparison of 1D linear barcodes and 2D QR matrix codes across payload capacity, POS laser vs imager optics, print size, and Reed-Solomon recovery.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "1D vs 2D QR Codes"
  },
  "/blog/gs1-guide": {
    title: "GS1 Barcode Compliance Step-by-Step Guide - Barcoder Pro",
    description:
      "Learn how to license official GS1 company prefixes, assign GTIN-12/GTIN-13 numbers accurately, calculate check digits, and pass retail POS verification.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "GS1 Compliance Guide"
  },
  "/blog/ean13-vs-code128": {
    title: "EAN-13 vs Code 128: Which Barcode to Choose? - Barcoder Pro",
    description:
      "Compare fixed-length EAN-13 retail checkout barcodes against alphanumeric Code 128 logistics labels to choose the right symbology for your supply chain.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "EAN-13 vs Code 128"
  },
  "/blog/print-quality-dpi-guide": {
    title: "Barcode Thermal Print Quality & DPI Guide - Barcoder Pro",
    description:
      "Eliminate POS scan failures by matching X-dimensions, bar width tolerance, and quiet zones precisely to 203, 300, and 600 DPI thermal label printers.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "Thermal Print DPI Guide"
  },
  "/blog/barcode-scanner-app-guide": {
    title: "Camera Barcode Scanning Optics & Best Practices - Barcoder Pro",
    description:
      "Optimize ambient lighting, symbol contrast ratios, quiet-zone margins, and focal distance for instant smartphone and industrial 2D camera decoding.",
    type: "article",
    category: "EducationalGuide",
    breadcrumbLabel: "Camera Scanning Guide"
  },
  "/pricing": {
    title: "Free Commercial Licensing & Plans - Barcoder Pro",
    description:
      "Barcoder Pro is 100% free forever for commercial retail packaging, Amazon FBA sellers, and warehouse logistics with zero watermarks, sign-ups, or royalties.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Commercial Licensing"
  },
  "/reviews": {
    title: "Verified Merchant Reviews & Ratings - Barcoder Pro",
    description:
      "Read verified feedback and ratings from retail shopkeepers, Amazon FBA sellers, publishers, and warehouse coordinators using Barcoder Pro in production.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Merchant Reviews"
  },
  "/feedback": {
    title: "User Feedback & Merchant Ratings - Barcoder Pro",
    description:
      "Share your printing workflow experience and read real merchant feedback from logistics coordinators, retail shopkeepers, and global e-commerce sellers.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "User Feedback"
  },
  "/about-us": {
    title: "About Barcoder Pro & Client-Side Architecture - Barcoder Pro",
    description:
      "Explore Barcoder Pro's zero-tracking browser barcode architecture engineered by lead developer Sukanta Singha in Berhampore, West Bengal, India.",
    type: "website",
    category: "AboutPage",
    breadcrumbLabel: "About Us"
  },
  "/about": {
    title: "About Barcoder Pro & Client-Side Architecture - Barcoder Pro",
    description:
      "Explore Barcoder Pro's zero-tracking browser barcode architecture engineered by lead developer Sukanta Singha in Berhampore, West Bengal, India.",
    type: "website",
    category: "AboutPage",
    breadcrumbLabel: "About Us",
    canonicalPath: "/about-us"
  },
  "/privacy-policy": {
    title: "Privacy Policy & Zero-Data Guarantee - Barcoder Pro",
    description:
      "Read our strict client-side privacy guarantee: 100% local browser barcode rendering, zero server SKU uploads, and full GDPR, CCPA & India DPDP compliance.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Privacy Policy"
  },
  "/privacy": {
    title: "Privacy Policy & Zero-Data Guarantee - Barcoder Pro",
    description:
      "Read our strict client-side privacy guarantee: 100% local browser barcode rendering, zero server SKU uploads, and full GDPR, CCPA & India DPDP compliance.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Privacy Policy",
    canonicalPath: "/privacy-policy"
  },
  "/terms-of-service": {
    title: "Terms of Service & Free Commercial Rights - Barcoder Pro",
    description:
      "Review our royalty-free worldwide commercial barcode license, full graphic ownership rights, and sample test-scan verification guidelines before mass print.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Terms of Service"
  },
  "/terms": {
    title: "Terms of Service & Free Commercial Rights - Barcoder Pro",
    description:
      "Review our royalty-free worldwide commercial barcode license, full graphic ownership rights, and sample test-scan verification guidelines before mass print.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Terms of Service",
    canonicalPath: "/terms-of-service"
  },
  "/editorial-policy": {
    title: "Editorial Policy & GS1 Technical Review - Barcoder Pro",
    description:
      "Learn how our optical engineering team verifies ISO/IEC barcode specifications, Modulo-10/103 check-digit formulas, and thermal DPI compliance guides.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Editorial Policy"
  },
  "/disclaimer": {
    title: "Barcode Print Verification Disclaimer - Barcoder Pro",
    description:
      "Essential thermal printhead DPI, ink spread, quiet-zone margin, and physical hardware laser scanner verification guidelines prior to commercial press runs.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Print Disclaimer"
  },
  "/cookies-policy": {
    title: "Cookies & Local Browser Storage Policy - Barcoder Pro",
    description:
      "Transparent breakdown of how Barcoder Pro uses localStorage for offline saved SKU vaults, theme preferences, and consent-compliant Google AdSense delivery.",
    type: "website",
    category: "WebPage",
    breadcrumbLabel: "Cookies Policy"
  },
  "/author": {
    title: "Sukanta Singha - Lead Software Engineer | Barcoder Pro",
    description:
      "Verified E-E-A-T engineering profile of Sukanta Singha, creator of Barcoder Pro in Berhampore, India and specialist in ISO/GS1 client-side barcode optics.",
    type: "website",
    category: "ProfilePage",
    breadcrumbLabel: "Author Profile"
  },
  "/sitemap": {
    title: "Owner HTML Sitemap & Tool Directory - Barcoder Pro",
    description:
      "Protected owner navigation index for Barcoder Pro endpoints.",
    type: "website",
    category: "CollectionPage",
    breadcrumbLabel: "HTML Sitemap",
    noindex: true
  },
  "/search": {
    title: "Search Barcode Formats & GS1 Guides - Barcoder Pro",
    description:
      "Instantly search all 18+ 1D and 2D barcode generators, Smart QR templates (Wi-Fi, UPI, vCard), check-digit calculators, and ISO/GS1 technical guides.",
    type: "website",
    category: "SearchResultsPage",
    breadcrumbLabel: "Search Directory"
  },
  "/contact-us": {
    title: "Contact Support & Engineering Desk - Barcoder Pro",
    description:
      "Contact Barcoder Pro lead engineer Sukanta Singha in Berhampore, West Bengal, India for technical barcode specifications, bug reports, or business inquiries.",
    type: "website",
    category: "ContactPage",
    breadcrumbLabel: "Contact Support"
  },
  "/contact": {
    title: "Contact Support & Engineering Desk - Barcoder Pro",
    description:
      "Contact Barcoder Pro lead engineer Sukanta Singha in Berhampore, West Bengal, India for technical barcode specifications, bug reports, or business inquiries.",
    type: "website",
    category: "ContactPage",
    breadcrumbLabel: "Contact Support",
    canonicalPath: "/contact-us"
  },
  "/faq": {
    title: "Frequently Asked Barcode & GS1 Questions - Barcoder Pro",
    description:
      "Direct engineering answers on commercial retail licensing, Amazon FBA FNSKU/UPC rules, EAN-13 vs Code 128 check digits, thermal DPI, and offline privacy.",
    type: "website",
    category: "FAQPage",
    breadcrumbLabel: "Technical FAQ"
  },
  "/developer-sdk": {
    title: "Developer JS SDK & Embeddable Barcode Widget - Barcoder Pro",
    description:
      "Integrate zero-tracking client-side barcode and QR code generation into billing, POS, and ERP apps with embeddable HTML widgets and JS SDK helpers.",
    type: "website",
    category: "DeveloperApplication",
    breadcrumbLabel: "Developer JS SDK"
  },
  "/courier-logistics-barcode-labels": {
    title: "Courier & Freight Tracking Barcode Label Generator - Barcoder Pro",
    description:
      "Generate Code 128 and ITF-14 courier airwaybill and parcel tracking labels calibrated for 203/300 DPI thermal printers with zero tracking.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Courier & Logistics Labels"
  },
  "/warehouse-inventory-audit-scanner": {
    title: "Warehouse Inventory Audit & Scanner-to-Excel Tool - Barcoder Pro",
    description:
      "Continuously scan warehouse bin and SKU barcodes with your phone camera and export timestamped CSV/Excel audit sheets 100% offline.",
    type: "website",
    category: "UtilityApplication",
    breadcrumbLabel: "Warehouse Inventory Audit"
  },
  "/amazon-fba-fnsku-label-maker": {
    title: "Amazon FBA FNSKU & Code 128 Label Generator - Barcoder Pro",
    description:
      "Create compliant Code 128 FNSKU product labels and multi-column A4 self-adhesive sticker sheets in 300 DPI vector SVG and PDF.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Amazon FBA FNSKU Labels"
  },
  "/gs1-supply-chain-labels": {
    title: "GS1-128 Supply Chain & Pharma Expiry Label Builder - Barcoder Pro",
    description:
      "Build GS1-128 FNC1 labels for (01) GTIN-14, (10) Batch/Lot, (17) Expiry Date, (21) Serial Number, and (00) SSCC-18 pallets with Modulo-10 checks.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "GS1 Supply Chain Labels"
  },
  "/sku-generator": {
    title: "Warehouse SKU Barcode Generator (Prefix & Batch) - Barcoder Pro",
    description:
      "Generate sequential warehouse SKU barcode labels with aisle/bin prefix support, live Code 128/39/GS1-128 previews, CSV export, and bulk batch printing.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Warehouse SKU Generator"
  },
  "/retail-mrp-sticker-generator": {
    title: "Free Retail MRP, Expiry & Barcode Sticker Maker - Barcoder Pro",
    description:
      "Create printable retail barcode stickers with Store Name, Product Title, MRP (INR/USD/EUR/GBP), Tax note, Batch/Lot, MFG & Expiry dates in PNG, SVG, A4 PDF, and ZPL/TSPL.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Retail MRP Sticker Maker"
  },
  "/upi-qr-standee-generator": {
    title: "Free Printable UPI QR Standee Generator (A5/A4/Tent PDF) - Barcoder Pro",
    description:
      "Design printable UPI payment QR counter standees for GPay, PhonePe, Paytm & BHIM with custom store name, fixed amount option, color themes, and A5/A4/foldable table tent PDF exports.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "UPI QR Standee Generator"
  },
  "/wifi-qr-card-generator": {
    title: "Free Printable Guest Wi-Fi QR Card Generator (A5/A4 PDF) - Barcoder Pro",
    description:
      "Create printable Guest Wi-Fi QR cards for cafés, hotels, and offices with WPA/WPA2/WPA3, WEP, or open networks, SSID and password box, PNG, vector SVG, and foldable tent PDF exports.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Guest Wi-Fi QR Card Generator"
  },
  "/csv-mrp-barcode-label-generator": {
    title: "Free CSV to Unique MRP Barcode Sticker A4 PDF Generator - Barcoder Pro",
    description:
      "Upload CSV or paste product rows to auto-generate unique retail MRP stickers with individual barcodes, titles, batch, MFG/EXP dates, and copy counts in multi-page A4 PDF booklets.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "CSV MRP Label Generator"
  },
  "/thermal-roll-barcode-label-pdf": {
    title: "Free Thermal Roll Barcode Label PDF Generator (50x25, 40x30, Custom) - Barcoder Pro",
    description:
      "Generate exact-size thermal roll barcode PDFs for Zebra, TSC, Xprinter, Rongta, and DYMO. Presets for 50x25mm, 38x25mm, 40x30mm, 75x50mm, 100x50mm, custom mm/in, 1-4 across, 300 DPI PNG, and ZPL/TSPL.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Thermal Roll PDF Generator"
  },
  "/4x6-shipping-label-generator": {
    title: "Free 4x6 Shipping & Courier Label Builder (100x150mm PDF & ZPL) - Barcoder Pro",
    description:
      "Create printable 4x6 inch (100x150mm) shipping and courier labels with COD/Prepaid badges, From/To addresses, Order ID, weight, dimensions, Code 128 tracking barcode, PNG, and Zebra ZPL II export.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "4x6 Shipping Label Builder"
  },
  "/barcode-scan-verifier": {
    title: "Free Online Barcode Scan Verifier & 650nm Red Laser Test - Barcoder Pro",
    description:
      "Verify barcode and QR scannability before printing. Test 650nm red-laser contrast, quiet-zone pixel width, GS1 Mod-10 check digits, ink-bleed simulation, and optical photo decoding locally.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Barcode Scan Verifier"
  },
  "/jewelry-apparel-pharmacy-barcode-tags": {
    title: "Jewelry, Apparel & Pharmacy Barcode Tags PDF - Barcoder Pro",
    description:
      "Create 55x12mm jewelry flag tags, 40x70mm apparel hang tags, and 38x25mm pharmacy vial labels in A4 PDF sheets, thermal PDF, and 300 DPI PNG.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "Jewelry, Apparel & Pharmacy Tags"
  },
  "/csv-thermal-roll-mini-tag-batch-generator": {
    title: "CSV to Thermal Roll PDF & Mini Tags Batch Maker - Barcoder Pro",
    description:
      "Import CSV rows to batch-print 50x25mm thermal roll PDFs, jewelry flag tags, apparel hang tags, and pharmacy vial labels with Shop Brand Kit auto-fill.",
    type: "website",
    category: "BusinessApplication",
    breadcrumbLabel: "CSV Thermal & Mini Tag Batch"
  }
};
