import React from "react";
import { renderQRCode, renderJsBarcode } from "../lib/dynamicEngines";
import { getDynamicUrl } from "../lib/urlHelper";
import { AdsterraDirectLinkWrapper } from "../lib/adsterraMonetization";
import { sanitizeStaticHtml } from "../lib/sanitizer";
import { lazyWithRetry } from "../lib/lazyWithRetry";

const InteractiveTutorialVideo = lazyWithRetry(() => import("./InteractiveTutorialVideo"));

interface BlogSystemProps {
  path: string;
  isDarkMode: boolean;
  navigate: (path: string) => void;
  showToast: (msg: string) => void;
}

export const BlogSystem: React.FC<BlogSystemProps> = ({ path, isDarkMode, navigate, showToast }) => {
  const bgCard = isDarkMode
    ? "bg-slate-900/40 border-slate-800 text-slate-300"
    : "bg-white border-slate-200 text-slate-700 shadow-sm";
  const bgSubCard = isDarkMode
    ? "bg-slate-950/80 border-slate-800"
    : "bg-slate-50 border-slate-200";
  const titleColor = isDarkMode ? "text-white" : "text-slate-900";

  const handleSpaNav = (e: React.MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(targetPath);
    }
  };

  const articles = [
    {
      id: "what-is-code128",
      title: "Understanding Code 128: The Industry Standard for Shipping & Logistics",
      subtitle: "Symbology specifications, Character Subsets A/B/C packing algorithms, and modern e-commerce warehousing.",
      tag: "Logistics & Shipping",
      readTime: "6 min read",
      author: "Sukanta Singha",
      url: "/blog/what-is-code128"
    },
    {
      id: "what-is-ean13",
      title: "The Anatomy of EAN-13 Product Barcodes: From Country Prefix to Checksum Calculation",
      subtitle: "A complete technical specification of retail GTIN-13 standards, GS1 country prefixes, and Modulo-10 checksums.",
      tag: "Retail POS",
      readTime: "7 min read",
      author: "Sukanta Singha",
      url: "/blog/what-is-ean13"
    },
    {
      id: "what-is-upc",
      title: "Master Guide to UPC-A and UPC-E Retail Barcodes in North America",
      subtitle: "How 12-digit UPC systems work, zero-suppression packing for small products, and Amazon FBA compliance.",
      tag: "E-Commerce",
      readTime: "5 min read",
      author: "Sukanta Singha",
      url: "/blog/what-is-upc"
    },
    {
      id: "barcode-vs-qr-code",
      title: "Linear (1D) Barcodes vs. 2D QR Codes: Quantitative Technical Comparison",
      subtitle: "Data density benchmarks, optical scanner mechanics, and Reed-Solomon error correction breakdown.",
      tag: "Technical Analysis",
      readTime: "8 min read",
      author: "Sukanta Singha",
      url: "/blog/barcode-vs-qr-code"
    },
    {
      id: "gs1-guide",
      title: "Universal GS1 Compliance: How to Properly Register Commercial Goods",
      subtitle: "Step-by-step guide to assigning company prefixes, allocating GTIN numbers, and configuring printing setups.",
      tag: "GS1 Compliance",
      readTime: "10 min read",
      author: "Sukanta Singha",
      url: "/blog/gs1-guide"
    },
    {
      id: "ean13-vs-code128",
      title: "EAN-13 vs. Code 128: Choosing the Right Barcode for Your Business",
      subtitle: "Key differences in character capacity, scanner compatibility, and point-of-sale checkout requirements.",
      tag: "Symbology Comparison",
      readTime: "6 min read",
      author: "Sukanta Singha",
      url: "/blog/ean13-vs-code128"
    },
    {
      id: "print-quality-dpi-guide",
      title: "Barcode Print Quality & Thermal DPI Guide: Preventing Scan Errors",
      subtitle: "Essential DPI requirements (203 vs 300 vs 600 DPI), bar width reduction (BWR), and ISO/IEC 15416 verification.",
      tag: "Thermal Printing",
      readTime: "7 min read",
      author: "Sukanta Singha",
      url: "/blog/print-quality-dpi-guide"
    },
    {
      id: "barcode-scanner-app-guide",
      title: "Mobile Camera Barcode Scanning: Best Practices & Optical Physics",
      subtitle: "How optical image decoders handle low-light environments, glare, focus distance, and skew angles.",
      tag: "Optical Scanning",
      readTime: "6 min read",
      author: "Sukanta Singha",
      url: "/blog/barcode-scanner-app-guide"
    }
  ];

  // If on blog index page (/blog or /blog/)
  if (path === "/blog" || path === "/blog/") {
    return (
      <div className="animate-fade max-w-5xl mx-auto px-2 space-y-8 min-w-0">
        <div className={`p-6 sm:p-8 rounded-2rem border transition-colors ${bgCard}`}>
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, "/")}
            className="inline-flex items-center gap-1.5 text-xs text-blue-500 font-bold hover:underline mb-6 cursor-pointer"
          >
            ← Back to Generator Suite
          </a>

          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl" aria-hidden="true">📚</span>
            <h1 className={`text-2xl sm:text-3xl font-extrabold ${titleColor}`}>
              Barcoder Pro Technical Engineering Blog
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
            Practical, human-engineered manuals on ISO/IEC barcode symbologies, GS1 GTIN registration, 203/300/600 DPI thermal printing calibration, and optical scanner physics—written by{" "}
            <a
              href="/author"
              onClick={(e) => handleSpaNav(e, "/author")}
              className="text-blue-400 font-bold hover:underline"
            >
              Sukanta Singha
            </a>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {articles.map((art) => (
              <a
                key={art.id}
                href={art.url}
                onClick={(e) => handleSpaNav(e, art.url)}
                className={`p-6 rounded-2xl border transition-all hover:border-blue-500/50 cursor-pointer space-y-3 flex flex-col justify-between no-underline ${bgSubCard}`}
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-2">
                    <span className="text-blue-400 font-semibold">{art.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <h2 className={`text-base font-extrabold hover:text-blue-400 transition-colors ${titleColor}`}>
                    {art.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {art.subtitle}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span>By <strong>{art.author}</strong></span>
                  <span className="text-blue-400 font-bold hover:underline flex items-center gap-1">
                    Read Article →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Fast 60-Second Interactive Visual Walkthrough (Zero MP4 Bloat, Lazy-Loaded) */}
        <React.Suspense
          fallback={
            <div className={`p-6 rounded-2xl border text-xs text-slate-400 text-center ${bgCard}`}>
              Loading 60-second visual barcode workflow guide...
            </div>
          }
        >
          <InteractiveTutorialVideo onNavigate={navigate} compact />
        </React.Suspense>
      </div>
    );
  }

  // Article details setup
  let blogTitle = "";
  let blogSubtitle = "";
  let tldrSummary = "";
  let blogBody = "";
  let widgetFormat = "CODE128";
  let widgetPlaceholder = "1200384950";
  let targetToolUrl = "/code128-generator";
  let targetToolLabel = "Open Free Code 128 Generator";

  if (path.includes("what-is-code128")) {
    blogTitle = "Understanding Code 128: The Industry Standard for Shipping & Logistics";
    blogSubtitle = "ISO/IEC 15417 symbology specifications, Character Subsets A/B/C packing algorithms, and warehouse label engineering.";
    tldrSummary =
      "Code 128 (ISO/IEC 15417) encodes all 128 ASCII characters using 11-module bar/space patterns and a mandatory Modulo-103 check character. Use Subset C for even-length numeric strings to cut label width by 50%, and switch to Subset B for alphanumeric warehouse SKUs.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. Why Logistics Teams Standardize on Code 128</h2>
      <p class="mb-4"><strong>Code 128</strong> is a high-density, continuous linear (1D) symbology specified under <strong>ISO/IEC 15417</strong>. Each symbol character consists of three bars and three spaces totaling exactly 11 modules, terminated by a 13-module stop pattern. Unlike Code 39, Code 128 natively supports uppercase, lowercase, digits, and ASCII control codes while embedding a mandatory <strong>Modulo-103</strong> check symbol before the stop guard—reducing misreads to fewer than 1 in 2.7 million scans.</p>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Character Subsets A, B, and C Compared</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Subset</th>
              <th class="py-2 pr-3 font-bold">Encoded Character Set</th>
              <th class="py-2 font-bold">Best Warehouse Use Case</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">Code 128-A</td>
              <td class="py-2 pr-3">A–Z, 0–9, ASCII 00–31 control codes</td>
              <td class="py-2">Automated PLC &amp; terminal Tab/Enter triggers</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">Code 128-B</td>
              <td class="py-2 pr-3">A–Z, a–z, 0–9, standard punctuation</td>
              <td class="py-2">Mixed SKU serials (e.g., <code>WH-BIN-042A</code>)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">Code 128-C</td>
              <td class="py-2 pr-3">Digit pairs <code>00</code>–<code>99</code> per 11-module symbol</td>
              <td class="py-2">SSCC-18 pallet labels &amp; 20-digit tracking IDs (50% narrower)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">3. GS1-128 &amp; Minimum Quiet Zone Rules</h2>
      <p class="mb-4">When prefixed with the <code>FNC1</code> character after the Start symbol, Code 128 becomes <strong>GS1-128</strong>, unlocking structured Application Identifiers such as <code>(01)</code> GTIN, <code>(10)</code> Batch/Lot, and <code>(17)</code> Expiration Date. Always maintain a blank <strong>10X Quiet Zone</strong> (at least 2.54 mm / 0.10 in) on both left and right ends so fixed-mount conveyor scanners detect the start/stop guards on the first pass.</p>
    `;
    widgetFormat = "CODE128";
    widgetPlaceholder = "SYS-LOGIS-902";
    targetToolUrl = "/code128-generator";
    targetToolLabel = "Launch Code 128 Generator";
  } else if (path.includes("what-is-ean13")) {
    blogTitle = "The Anatomy of EAN-13 Product Barcodes: From Country Prefix to Checksum Calculation";
    blogSubtitle = "ISO/IEC 15420 retail GTIN-13 architecture, GS1 country prefixes (including 890 India), and Modulo-10 verification.";
    tldrSummary =
      "EAN-13 encodes a 13-digit GTIN for global retail POS checkout. The first digit is encoded implicitly via Left-Hand odd/even parity rather than separate bars, and the 13th digit is a strict Modulo-10 check digit weighted 1x and 3x across positions 1–12.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. Defining EAN-13 (ISO/IEC 15420)</h2>
      <p class="mb-4">The <strong>EAN-13 (International Article Number / GTIN-13)</strong> is the universal retail checkout barcode scanned in supermarkets, pharmacies, and Amazon fulfillment centers worldwide. At nominal 100% magnification, an EAN-13 symbol measures <strong>37.29 mm wide × 25.93 mm high</strong> with a <strong>0.330 mm (13 mil)</strong> X-dimension, plus a mandatory 11X left quiet zone (3.63 mm) and 7X right quiet zone (2.31 mm).</p>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Four-Part Digit Structure</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Segment</th>
              <th class="py-2 pr-3 font-bold">Length</th>
              <th class="py-2 font-bold">Engineering Purpose</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-semibold">GS1 Prefix</td>
              <td class="py-2 pr-3 font-mono">3 digits</td>
              <td class="py-2">Identifies issuing GS1 Member Organization (e.g., <code>890</code> India, <code>500–509</code> UK, <code>400–440</code> Germany)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Company Prefix</td>
              <td class="py-2 pr-3 font-mono">4–6 digits</td>
              <td class="py-2">Licensed uniquely to your brand entity by GS1</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Item Reference</td>
              <td class="py-2 pr-3 font-mono">3–5 digits</td>
              <td class="py-2">Assigned per SKU variant (every size or color requires its own GTIN)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Check Digit</td>
              <td class="py-2 pr-3 font-mono">1 digit</td>
              <td class="py-2">Modulo-10 mathematical checksum preventing keystroke &amp; scan errors</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">3. Step-by-Step Modulo-10 Verification</h2>
      <p class="mb-4">For the 12-digit payload <code>890123456789</code>: sum odd positions <code>(8+0+2+4+6+8 = 28)</code>, sum even positions × 3 <code>((9+1+3+5+7+9) × 3 = 102)</code>, combine <code>28 + 102 = 130</code>, and subtract from the next multiple of 10: <code>(10 - (130 mod 10)) mod 10 = 0</code>. Complete GTIN-13: <strong><code>8901234567890</code></strong>.</p>
    `;
    widgetFormat = "EAN13";
    widgetPlaceholder = "8901234567890";
    targetToolUrl = "/ean13-generator";
    targetToolLabel = "Launch EAN-13 Generator";
  } else if (path.includes("what-is-upc")) {
    blogTitle = "Master Guide to UPC-A and UPC-E Retail Barcodes in North America";
    blogSubtitle = "How 12-digit GTIN-12 UPC systems work, zero-suppression UPC-E rules for small packaging, and Amazon FBA rules.";
    tldrSummary =
      "UPC-A (GTIN-12) is the 12-digit retail standard for the United States and Canada. Every UPC-A is forward-compatible with global EAN-13 scanners by prepending a leading zero, while UPC-E compresses eligible zero-heavy GTIN-12 codes into an 8-digit footprint for cosmetics and small blister packs.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. UPC-A Architecture &amp; Number System Digits</h2>
      <p class="mb-4"><strong>Universal Product Code (UPC-A)</strong> encodes 12 numeric digits: 1 Number System character (<code>0, 1, 6, 7, 8</code> for standard retail goods, <code>2</code> for random-weight deli/meat items, <code>3</code> for National Drug Code pharmaceuticals, and <code>5</code> for coupons), a 5-digit manufacturer ID, a 5-digit item code, and a 1-digit Modulo-10 check digit.</p>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. UPC-A vs. Zero-Suppressed UPC-E</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Format</th>
              <th class="py-2 pr-3 font-bold">Digits</th>
              <th class="py-2 pr-3 font-bold">100% Nominal Width</th>
              <th class="py-2 font-bold">Ideal Packaging</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">UPC-A</td>
              <td class="py-2 pr-3 font-mono">12</td>
              <td class="py-2 pr-3 font-mono">37.29 mm</td>
              <td class="py-2">Standard retail boxes, bottles, Amazon FBA units</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">UPC-E</td>
              <td class="py-2 pr-3 font-mono">8</td>
              <td class="py-2 pr-3 font-mono">22.11 mm</td>
              <td class="py-2">Lipsticks, pens, travel-size toiletries (Number System 0 or 1)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">3. Amazon FBA Seller Compliance Tip</h2>
      <p class="mb-4">Amazon validates every UPC against the official <strong>GS1 GEPIR / Verified by GS1</strong> database during product listing creation. Avoid third-party resold UPC spreadsheets; license your GTINs directly from GS1 US or your national GS1 office, or apply for an Amazon GTIN Exemption for private-label bundles using Code 128 FNSKU labels.</p>
    `;
    widgetFormat = "UPC";
    widgetPlaceholder = "012345678905";
    targetToolUrl = "/upca-generator";
    targetToolLabel = "Launch UPC-A Generator";
  } else if (path.includes("barcode-vs-qr-code")) {
    blogTitle = "Linear (1D) Barcodes vs. 2D QR Codes: Quantitative Technical Comparison";
    blogSubtitle = "Data density benchmarks, laser vs. CMOS imager mechanics, Reed-Solomon error recovery, and GS1 Sunrise 2027.";
    tldrSummary =
      "1D barcodes store 8–80 characters horizontally for sub-100ms laser checkout and database lookup, whereas 2D QR Codes (ISO/IEC 18004) store up to 4,296 alphanumeric characters omnidirectionally with up to 30% Reed-Solomon damage recovery.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. Quantitative Specification Matrix</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Parameter</th>
              <th class="py-2 pr-3 font-bold">1D Linear (Code 128 / EAN-13)</th>
              <th class="py-2 font-bold">2D Matrix (QR Code / DataMatrix)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-semibold">Max Payload</td>
              <td class="py-2 pr-3">12–80 characters</td>
              <td class="py-2">Up to 7,089 numeric / 4,296 alphanumeric</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Scanner Hardware</td>
              <td class="py-2 pr-3">1D Red Laser OR 2D CMOS Imager</td>
              <td class="py-2">2D CMOS Imager &amp; Smartphone Cameras only</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Damage Tolerance</td>
              <td class="py-2 pr-3">Low (single vertical scratch breaks line)</td>
              <td class="py-2">High — 7% (L), 15% (M), 25% (Q), 30% (H) recovery</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Center Logo Support</td>
              <td class="py-2 pr-3">No</td>
              <td class="py-2">Yes (safe up to 18% area at Error Level H)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Preparing for GS1 Sunrise 2027</h2>
      <p class="mb-4">Global retailers are upgrading checkout lanes from legacy 1D lasers to 2D optical imagers under <strong>GS1 Sunrise 2027</strong>. Using <strong>GS1 Digital Link</strong> inside a QR Code allows a single square code on packaging to open nutritional/warranty pages on a consumer&apos;s phone while simultaneously ringing up the GTIN price, batch lot, and expiry date at the supermarket POS.</p>
    `;
    widgetFormat = "QR";
    widgetPlaceholder = getDynamicUrl("/");
    targetToolUrl = "/qr-code-generator";
    targetToolLabel = "Launch Custom QR Code Maker";
  } else if (path.includes("ean13-vs-code128")) {
    blogTitle = "EAN-13 vs. Code 128: Choosing the Right Barcode for Your Business";
    blogSubtitle = "Clear decision framework comparing retail POS GTIN-13 requirements against internal SKU and carton logistics.";
    tldrSummary =
      "Choose EAN-13 when selling finished consumer products at retail checkout or on Amazon/Flipkart (requires an official GS1 13-digit GTIN). Choose Code 128 for internal inventory SKUs, warehouse bin tags, Amazon FNSKU stickers, and shipping cartons where letters, hyphens, and variable lengths are needed free of registration fees.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. Side-by-Side Decision Matrix</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Requirement</th>
              <th class="py-2 pr-3 font-bold">EAN-13 (ISO/IEC 15420)</th>
              <th class="py-2 font-bold">Code 128 (ISO/IEC 15417)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-semibold">Allowed Characters</td>
              <td class="py-2 pr-3">Digits 0–9 only (fixed 13 digits)</td>
              <td class="py-2">Full 128 ASCII (A–Z, a–z, 0–9, symbols)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">GS1 Fee Required?</td>
              <td class="py-2 pr-3">Yes, for public retail stores &amp; marketplaces</td>
              <td class="py-2">No for internal SKUs, bins &amp; private fulfillment</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Supermarket POS</td>
              <td class="py-2 pr-3">Universal 100% compatibility</td>
              <td class="py-2">Not accepted on retail checkout lanes</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-semibold">Cartons &amp; Pallets</td>
              <td class="py-2 pr-3">Rarely used on outer cartons</td>
              <td class="py-2">Global standard (Code 128 &amp; GS1-128)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Practical Rule of Thumb</h2>
      <p class="mb-4">Most growing brands use <strong>both</strong> formats simultaneously: an <strong>EAN-13</strong> printed on the individual consumer unit for store cashiers, and a <strong>Code 128 / GS1-128</strong> sticker applied to the master corrugated carton and warehouse shelf rack for ERP/WMS picking.</p>
    `;
    widgetFormat = "CODE128";
    widgetPlaceholder = "CARTON-88902-X";
    targetToolUrl = "/code128-generator";
    targetToolLabel = "Compare in Live Generator";
  } else if (path.includes("print-quality-dpi-guide")) {
    blogTitle = "Barcode Print Quality & Thermal DPI Guide: Preventing Scan Errors";
    blogSubtitle = "Exact pixel-grid math for 203, 300, and 600 DPI printheads, Bar Width Reduction (BWR), and ISO/IEC 15416 grading.";
    tldrSummary =
      "Never scale barcode bitmaps arbitrarily—quantize your narrow bar width (X-dimension) to whole printhead dots: multiples of 0.125 mm on 203 DPI (8 dots/mm) or 0.0847 mm on 300 DPI (12 dots/mm). Export SVG or 3x–5x PNG to achieve ISO/IEC 15416 Grade A/B (≥ 3.0).";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. Thermal Printhead Dot Pitch Table (Zebra, TSC, Honeywell)</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">Printer Resolution</th>
              <th class="py-2 pr-3 font-bold">Dots / mm</th>
              <th class="py-2 pr-3 font-bold">1 Dot Size</th>
              <th class="py-2 font-bold">Recommended Retail X-Dim</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">203 DPI</td>
              <td class="py-2 pr-3 font-mono">8 dpmm</td>
              <td class="py-2 pr-3 font-mono">0.125 mm (4.92 mil)</td>
              <td class="py-2">3 dots = <strong>0.375 mm</strong> (14.8 mil)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">300 DPI</td>
              <td class="py-2 pr-3 font-mono">12 dpmm</td>
              <td class="py-2 pr-3 font-mono">0.0847 mm (3.33 mil)</td>
              <td class="py-2">4 dots = <strong>0.339 mm</strong> (13.3 mil — nominal EAN)</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono font-bold">600 DPI</td>
              <td class="py-2 pr-3 font-mono">24 dpmm</td>
              <td class="py-2 pr-3 font-mono">0.0423 mm (1.67 mil)</td>
              <td class="py-2">6–8 dots = <strong>0.254–0.339 mm</strong> (micro PCB/UDI)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Bar Width Reduction (BWR) &amp; Wavelength Contrast</h2>
      <p class="mb-4">Wet flexographic ink and high-heat wax thermal ribbons spread slightly into white spaces—a phenomenon known as press gain. Keep dark bars Pure Black (<code>#000000</code>) or deep navy on matte white stock, and <strong>never print red bars on white</strong> because 650 nm red laser diodes see red ink as indistinguishable from white paper.</p>
    `;
    widgetFormat = "CODE128";
    widgetPlaceholder = "DPI-TEST-300";
    targetToolUrl = "/code128-generator";
    targetToolLabel = "Export 300+ DPI Vector Label";
  } else if (path.includes("barcode-scanner-app-guide")) {
    blogTitle = "Mobile Camera Barcode Scanning: Best Practices & Optical Physics";
    blogSubtitle = "How CMOS camera decoders handle specular glare, rolling shutter motion blur, focus distance, and quiet zones.";
    tldrSummary =
      "Hold smartphone cameras 10–18 cm away from the label and tilt 15 degrees off-perpendicular on glossy shrink-wrap to eliminate LED specular glare. Ensure at least a 4-module Quiet Zone around QR codes and a 10X Quiet Zone around 1D barcodes.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. CMOS Image Decoding vs. Laser Sweeps</h2>
      <p class="mb-4">Browser-based webcam and smartphone scanners capture 2D grayscale frames via <code>MediaDevices.getUserMedia</code> and apply adaptive local thresholding (Sauvola / Otsu binarization) to locate high-frequency edge transitions. Unlike laser beams, CMOS sensors decode 2D QR, DataMatrix, and PDF417 codes at any 360° roll angle.</p>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Troubleshooting Failed Camera Reads</h2>
      <ul class="list-disc pl-5 mb-4 space-y-1.5">
        <li><strong>Specular Glare on Laminated Film:</strong> Tilt the phone <strong>15°–20°</strong> rather than shooting dead-flat under overhead fluorescent lights.</li>
        <li><strong>Minimum Focus Distance:</strong> Moving closer than 8 cm exceeds most smartphone macro focal planes, blurring narrow 1-module bars together. Instead, step back to 12–15 cm so autofocus locks crisply.</li>
        <li><strong>Curved Bottle Distortion:</strong> Always orient 1D linear bars in a &quot;ladder&quot; orientation (bars wrapping horizontally, stacked vertically) along narrow vials and beverage cans so curve foreshortening does not compress outer guard bars.</li>
      </ul>
    `;
    widgetFormat = "CODE128";
    widgetPlaceholder = "SCAN-OPTIC-44";
    targetToolUrl = "/barcode-scanner";
    targetToolLabel = "Test Live Camera Barcode Scanner";
  } else {
    blogTitle = "Universal GS1 Compliance: How to Properly Register Commercial Goods";
    blogSubtitle = "Step-by-step guide to licensing a GS1 Company Prefix, allocating GTIN-13/GTIN-12 numbers, and avoiding marketplace rejection.";
    tldrSummary =
      "To sell retail products on Amazon, Walmart, Flipkart, or supermarket chains, license an official GS1 Company Prefix from your national GS1 authority (such as GS1 India or GS1 US), assign a unique GTIN per product/size/color variant, and export crisp 300+ DPI EAN-13 or UPC-A graphics.";
    blogBody = `
      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">1. How GS1 Prefix Capacity Scales</h2>
      <div class="overflow-x-auto my-3">
        <table class="w-full text-left border-collapse text-xs tabular-nums">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="py-2 pr-3 font-bold">GS1 Prefix Length</th>
              <th class="py-2 pr-3 font-bold">Item Reference Digits</th>
              <th class="py-2 font-bold">Total Unique GTIN-13 SKUs</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/40">
            <tr>
              <td class="py-2 pr-3 font-mono">9 digits</td>
              <td class="py-2 pr-3 font-mono">3 digits (000–999)</td>
              <td class="py-2 font-mono font-bold">1,000 SKUs</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono">8 digits</td>
              <td class="py-2 pr-3 font-mono">4 digits (0000–9999)</td>
              <td class="py-2 font-mono font-bold">10,000 SKUs</td>
            </tr>
            <tr>
              <td class="py-2 pr-3 font-mono">7 digits</td>
              <td class="py-2 pr-3 font-mono">5 digits (00000–99999)</td>
              <td class="py-2 font-mono font-bold">100,000 SKUs</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-base font-bold text-blue-500 mt-4 mb-2">2. Four-Step Commercial Rollout Checklist</h2>
      <ul class="list-disc pl-5 mb-4 space-y-1.5">
        <li><strong>Step 1 — Register with Your National GS1 Office:</strong> Apply at GS1 India (prefix <code>890</code>), GS1 US, or GS1 UK under your legal business GST/EIN entity.</li>
        <li><strong>Step 2 — Allocate Unique GTINs per Variant:</strong> Every distinct flavor, pack count, color, or size requires its own GTIN—never reuse retired numbers.</li>
        <li><strong>Step 3 — Export Vector Artwork:</strong> Enter your 12-digit payload in Barcoder Pro to auto-verify the 13th Modulo-10 check digit and export SVG or 300+ DPI PNG artwork.</li>
        <li><strong>Step 4 — Physical Sample Verification:</strong> Print one physical proof label and test-scan with a hardware POS scanner or our Live Camera Scanner before mass packaging runs.</li>
      </ul>
    `;
    widgetFormat = "GS1_128";
    widgetPlaceholder = "(01)08901234567893";
    targetToolUrl = "/gs1-barcode-generator";
    targetToolLabel = "Launch GS1-128 Barcode Generator";
  }

  const handleWidgetDownload = async (inputVal: string) => {
    try {
      const tempCanvas = document.createElement("canvas");
      if (widgetFormat === "QR") {
        await renderQRCode(tempCanvas, inputVal, { width: 300 });
        const a = document.createElement("a");
        a.download = `Blog_BarcoderPro_Widget.png`;
        a.href = tempCanvas.toDataURL("image/png");
        a.click();
      } else {
        const jsFormat = widgetFormat === "GS1_128" ? "CODE128" : widgetFormat;
        await renderJsBarcode(tempCanvas, inputVal, {
          format: jsFormat,
          lineColor: "#000000",
          width: 2,
          height: 80
        });
        const a = document.createElement("a");
        a.download = `Blog_BarcoderPro_Widget.png`;
        a.href = tempCanvas.toDataURL("image/png");
        a.click();
      }
      showToast("✅ Downloaded from informational widget!");
    } catch {
      showToast("❌ Unable to compile widget text");
    }
  };

  return (
    <div className="animate-fade max-w-5xl mx-auto px-2 space-y-8 min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start min-w-0">
        {/* Core informational text */}
        <article className={`lg:col-span-8 p-6 sm:p-8 rounded-2rem border transition-colors min-w-0 ${bgCard}`}>
          <a
            href="/blog"
            onClick={(e) => handleSpaNav(e, "/blog")}
            className="inline-flex items-center gap-1.5 text-xs text-blue-500 font-bold hover:underline mb-6 cursor-pointer"
          >
            ← Back to Blog Directory
          </a>

          <h1
            className={`text-2xl sm:text-3xl font-extrabold pb-3 border-b border-dashed ${
              isDarkMode ? "text-white border-slate-800" : "text-slate-900 border-slate-200"
            }`}
          >
            {blogTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-2.5">
            <span>
              Written by{" "}
              <a
                href="/author"
                onClick={(e) => handleSpaNav(e, "/author")}
                className="text-blue-400 font-bold hover:underline"
              >
                Sukanta Singha
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <span>Reviewed against ISO/IEC &amp; GS1 General Specifications</span>
          </div>
          <p className="text-xs text-blue-500 font-bold mt-2 italic">{blogSubtitle}</p>

          {/* AEO / Speakable Quick Engineering Takeaway Box */}
          <div className={`aeo-tldr-box mt-5 p-4 rounded-xl border text-xs leading-relaxed ${bgSubCard}`}>
            <div className="font-extrabold text-blue-400 mb-1">
              Quick Engineering Takeaway (TL;DR)
            </div>
            <p>{tldrSummary}</p>
          </div>

          <div
            className="blog-main-content mt-6 text-xs sm:text-[13px] leading-relaxed space-y-4 overflow-x-hidden"
            dangerouslySetInnerHTML={{ __html: sanitizeStaticHtml(blogBody) }}
          ></div>

          {/* Direct Action Link to Matching Tool */}
          <div className="mt-6 pt-4 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Ready to create compliant labels using this specification?
            </span>
            <a
              href={targetToolUrl}
              onClick={(e) => handleSpaNav(e, targetToolUrl)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors no-underline"
            >
              <span>{targetToolLabel}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          {/* Directory links — All 8 Guides with Semantic Crawlable Anchors */}
          <div className="border-t border-dashed border-slate-800/60 mt-8 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-500 mb-3">
              📖 Continuous Learning Directory
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-semibold">
              {articles.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  onClick={(e) => handleSpaNav(e, item.url)}
                  className="text-left text-blue-400 hover:underline py-1"
                >
                  📚 {item.title.split(":")[0]}
                </a>
              ))}
            </div>
          </div>
        </article>

        {/* Sidebar Mini Widget */}
        <aside className="lg:col-span-4 space-y-6 min-w-0">
          <div className={`p-5 rounded-2rem border transition-colors ${bgCard}`}>
            <span className="text-xl" aria-hidden="true">⚡</span>
            <h2 className={`text-sm font-extrabold mt-1 mb-2 ${titleColor}`}>
              Instant Informative Generator
            </h2>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Test your own payload live using the widget pre-configured to <strong>{widgetFormat}</strong>. Renders 100% locally in your browser.
            </p>

            <div className="space-y-3">
              <label htmlFor="widgetInputVal" className="sr-only">
                Sample barcode value
              </label>
              <input
                id="widgetInputVal"
                type="text"
                key={path}
                defaultValue={widgetPlaceholder}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold border outline-none ${
                  isDarkMode
                    ? "bg-slate-950 border-slate-800 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
              <AdsterraDirectLinkWrapper>
                <button
                  type="button"
                  onClick={() => {
                    const val =
                      (document.getElementById("widgetInputVal") as HTMLInputElement)?.value ||
                      widgetPlaceholder;
                    handleWidgetDownload(val);
                  }}
                  className="w-full min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Download Test Barcode PNG
                </button>
              </AdsterraDirectLinkWrapper>
            </div>
          </div>

          {/* Quick specs card */}
          <div className={`p-5 rounded-2rem border transition-colors ${bgCard}`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${titleColor}`}>
              📋 Quick Parameters Sheet
            </h3>
            <div className="text-[11px] space-y-1.5 text-slate-400 font-semibold leading-relaxed">
              <p>📍 License: Free commercial &amp; retail use</p>
              <p>🌐 Privacy: 100% client-side browser rendering</p>
              <p>💾 Export: PNG (1x–5x), Vector SVG &amp; PDF</p>
              <p>🏁 Compliance: ISO/IEC &amp; GS1 General Specs</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Lazy-Loaded 60-Second Visual Tutorial Walkthrough */}
      <React.Suspense fallback={null}>
        <InteractiveTutorialVideo onNavigate={navigate} compact />
      </React.Suspense>
    </div>
  );
};
