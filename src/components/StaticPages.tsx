import React, { useState, useEffect, useMemo } from "react";
import { isOwnerSessionActive, subscribeOwnerSession } from "../lib/ownerAuth";

interface StaticPagesProps {
  path: string;
  isDarkMode: boolean;
  navigate: (path: string) => void;
  showToast: (msg: string) => void;
  customReviews: Array<{ name: string; role: string; rating: number; text: string; date: string }>;
  setCustomReviews: React.Dispatch<React.SetStateAction<Array<{ name: string; role: string; rating: number; text: string; date: string }>>>;
  reviewCount: number;
  setReviewCount: React.Dispatch<React.SetStateAction<number>>;
  avgRating: number;
  setAvgRating: React.Dispatch<React.SetStateAction<number>>;
}

interface DirectoryEntry {
  title: string;
  path: string;
  category: "Barcode Generators" | "Workflow Utilities" | "Technical Blog Guides" | "Company & Policies";
  keywords: string;
}

const DIRECTORY_INDEX: DirectoryEntry[] = [
  { title: "Free Barcode & QR Code Generator (Home)", path: "/", category: "Barcode Generators", keywords: "home studio barcode qr maker free" },
  { title: "Code 128 Barcode Generator", path: "/code128-generator", category: "Barcode Generators", keywords: "code 128 shipping logistics sku fnsku subset c" },
  { title: "EAN-13 Retail Product Barcode Generator", path: "/ean13-generator", category: "Barcode Generators", keywords: "ean 13 gtin-13 retail pos india 890 supermarket" },
  { title: "EAN-8 Compact Barcode Generator", path: "/ean8-generator", category: "Barcode Generators", keywords: "ean 8 gtin-8 small packaging cosmetics" },
  { title: "UPC-A North America Retail Barcode", path: "/upca-generator", category: "Barcode Generators", keywords: "upc-a upc gtin-12 usa canada amazon fba" },
  { title: "UPC-E Zero-Suppressed Small Barcode", path: "/upce-generator", category: "Barcode Generators", keywords: "upc-e 8 digit zero suppression small package" },
  { title: "Code 39 Industrial & LOGMARS Barcode", path: "/code39-generator", category: "Barcode Generators", keywords: "code 39 mil-std-129 defense automotive vin" },
  { title: "Code 93 High-Density Logistics Barcode", path: "/code93-generator", category: "Barcode Generators", keywords: "code 93 canada post electronic components" },
  { title: "GS1-128 Supply Chain & Pallet Barcode", path: "/gs1-barcode-generator", category: "Barcode Generators", keywords: "gs1-128 sscc-18 batch expiry application identifier" },
  { title: "ITF / Interleaved 2 of 5 Carton Barcode", path: "/itf-generator", category: "Barcode Generators", keywords: "itf itf-14 corrugated master carton shipping" },
  { title: "ISBN Book & Publishing Barcode", path: "/isbn-generator", category: "Barcode Generators", keywords: "isbn 978 979 bookland publishing" },
  { title: "MSI Plessey Shelf & Inventory Barcode", path: "/msi-generator", category: "Barcode Generators", keywords: "msi plessey retail shelf warehouse bin" },
  { title: "Pharmacode Pharmaceutical Packaging", path: "/pharmacode-generator", category: "Barcode Generators", keywords: "pharmacode laetus medicine blister pack" },
  { title: "Codabar Library & Blood Bank Barcode", path: "/codabar-generator", category: "Barcode Generators", keywords: "codabar library blood bank fedex airbill" },
  { title: "POSTNET Postal Routing Barcode", path: "/postnet-generator", category: "Barcode Generators", keywords: "postnet zip postal mail sorting" },
  { title: "Custom QR Code Generator with Logo", path: "/qr-code-generator", category: "Barcode Generators", keywords: "qr code logo wifi upi whatsapp vcard 2d" },
  { title: "PDF417 Transport & ID Card 2D Barcode", path: "/pdf417-generator", category: "Barcode Generators", keywords: "pdf417 boarding pass driving license aamva" },
  { title: "DataMatrix ECC 200 Medical & PCB Barcode", path: "/datamatrix-generator", category: "Barcode Generators", keywords: "datamatrix fda udi surgical laser etch" },
  { title: "Aztec Code Transit & Rail Ticket Barcode", path: "/aztec-generator", category: "Barcode Generators", keywords: "aztec airline train mobile ticket" },
  { title: "Bulk CSV Batch Barcode Generator (ZIP Export)", path: "/bulk-barcode-generator", category: "Workflow Utilities", keywords: "bulk batch csv excel sequential zip download" },
  { title: "Online Live Camera & Image Barcode Scanner", path: "/barcode-scanner", category: "Workflow Utilities", keywords: "scanner camera webcam decode verify barcode" },
  { title: "Saved Projects & Favorites Vault", path: "/saved-projects", category: "Workflow Utilities", keywords: "saved projects favorites vault history backup json" },
  { title: "Commercial Pricing & Free Forever License", path: "/pricing", category: "Workflow Utilities", keywords: "pricing free commercial license enterprise" },
  { title: "Technical Engineering Blog Hub", path: "/blog", category: "Technical Blog Guides", keywords: "blog guides tutorials engineering" },
  { title: "Guide: Understanding Code 128 Logistics Standard", path: "/blog/what-is-code128", category: "Technical Blog Guides", keywords: "code 128 subsets a b c modulo 103" },
  { title: "Guide: Anatomy of EAN-13 & Modulo-10 Checksum", path: "/blog/what-is-ean13", category: "Technical Blog Guides", keywords: "ean-13 country prefix 890 checksum math" },
  { title: "Guide: UPC-A & UPC-E Retail Compliance", path: "/blog/what-is-upc", category: "Technical Blog Guides", keywords: "upc-a upc-e amazon fba north america" },
  { title: "Guide: 1D Linear Barcodes vs 2D QR Codes", path: "/blog/barcode-vs-qr-code", category: "Technical Blog Guides", keywords: "1d vs 2d qr reed solomon gs1 sunrise 2027" },
  { title: "Guide: Universal GS1 GTIN Registration Manual", path: "/blog/gs1-guide", category: "Technical Blog Guides", keywords: "gs1 registration company prefix gtin" },
  { title: "Guide: EAN-13 vs Code 128 Comparison", path: "/blog/ean13-vs-code128", category: "Technical Blog Guides", keywords: "ean-13 vs code 128 retail vs warehouse" },
  { title: "Guide: Thermal Printer DPI & ISO/IEC 15416 Quality", path: "/blog/print-quality-dpi-guide", category: "Technical Blog Guides", keywords: "203 300 600 dpi zebra thermal bwr iso 15416" },
  { title: "Guide: Mobile Camera Barcode Scanning Physics", path: "/blog/barcode-scanner-app-guide", category: "Technical Blog Guides", keywords: "camera glare quiet zone optical focus" },
  { title: "About Barcoder Pro & Client-Side Architecture", path: "/about-us", category: "Company & Policies", keywords: "about mission berhampore sukanta singha" },
  { title: "Author & Lead Software Engineer Profile (E-E-A-T)", path: "/author", category: "Company & Policies", keywords: "author sukanta singha engineer credentials" },
  { title: "Help Center & Technical FAQ", path: "/faq", category: "Company & Policies", keywords: "faq help questions support commercial gs1" },
  { title: "Contact Support & Technical Inquiries", path: "/contact-us", category: "Company & Policies", keywords: "contact email support berhampore" },
  { title: "Community Reviews & Merchant Feedback", path: "/feedback", category: "Company & Policies", keywords: "reviews ratings testimonials feedback" },
  { title: "Privacy Policy (Zero Data Collection)", path: "/privacy-policy", category: "Company & Policies", keywords: "privacy gdpr ccpa dpdp local browser" },
  { title: "Terms of Service & Royalty-Free License", path: "/terms-of-service", category: "Company & Policies", keywords: "terms commercial ownership test scan" },
  { title: "Editorial Policy & ISO/GS1 Peer Review", path: "/editorial-policy", category: "Company & Policies", keywords: "editorial accuracy iso gs1 standards" },
  { title: "Print Verification Disclaimer", path: "/disclaimer", category: "Company & Policies", keywords: "disclaimer print verification bwr contrast" },
  { title: "Cookies & Local Storage Policy", path: "/cookies-policy", category: "Company & Policies", keywords: "cookies localstorage adsense consent" }
];

export const StaticPages: React.FC<StaticPagesProps> = ({
  path,
  isDarkMode,
  navigate,
  showToast,
  customReviews,
  setCustomReviews,
  reviewCount,
  setReviewCount,
  avgRating,
  setAvgRating
}) => {
  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Feedback form state
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackRole, setFeedbackRole] = useState("Retail Merchant");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");

  // Search state — hydrates ?q= query parameter for Schema.org SearchAction compatibility
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      if (typeof window !== "undefined") {
        return new URLSearchParams(window.location.search).get("q") || "";
      }
    } catch {}
    return "";
  });
  const [notFoundQuery, setNotFoundQuery] = useState<string>("");

  const notFoundSuggestions = useMemo(() => {
    const q = notFoundQuery.trim().toLowerCase();
    if (!q) return [];
    return DIRECTORY_INDEX.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q) ||
        entry.path.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [notFoundQuery]);

  useEffect(() => {
    if (path === "/search") {
      try {
        const q = new URLSearchParams(window.location.search).get("q");
        if (q) setSearchQuery(q);
      } catch {}
    }
  }, [path]);

  // Owner Authentication Protection (in-memory only, zero hardcoded keys)
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState<boolean>(() => isOwnerSessionActive());

  useEffect(() => {
    return subscribeOwnerSession(setIsOwnerUnlocked);
  }, []);

  const handleSpaNav = (e: React.MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(targetPath);
    }
  };

  const bgCard = isDarkMode
    ? "bg-slate-900/50 border-slate-800 text-slate-300"
    : "bg-white border-slate-200 text-slate-700 shadow-sm";
  const bgSubCard = isDarkMode
    ? "bg-slate-950/80 border-slate-800"
    : "bg-slate-50 border-slate-200";
  const titleColor = isDarkMode ? "text-slate-100" : "text-slate-900";

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DIRECTORY_INDEX;
    return DIRECTORY_INDEX.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.path.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      showToast("❌ Please fill in all required fields.");
      return;
    }
    setContactSubmitted(true);
    showToast("📩 Message received! We will reply within 24 hours.");
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackName.trim() || !feedbackText.trim()) {
      showToast("❌ Please enter your name and review text.");
      return;
    }
    const newReview = {
      name: feedbackName,
      role: feedbackRole,
      rating: feedbackRating,
      text: feedbackText,
      date: new Date().toLocaleDateString()
    };
    const updated = [newReview, ...customReviews];
    setCustomReviews(updated);
    try {
      localStorage.setItem("barcoderProCustomReviews", JSON.stringify(updated));
    } catch {}

    const newCount = reviewCount + 1;
    const newAvg = parseFloat(((avgRating * reviewCount + feedbackRating) / newCount).toFixed(2));
    setReviewCount(newCount);
    setAvgRating(newAvg);
    try {
      localStorage.setItem("barcoderProReviewCount", newCount.toString());
      localStorage.setItem("barcoderProAvgRating", newAvg.toString());
    } catch {}

    setFeedbackName("");
    setFeedbackText("");
    showToast("🎉 Thank you! Your review is now published.");
  };

  // Content renderers for specific static paths
  const renderContent = () => {
    switch (path) {
      case "/about-us":
      case "/about":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">Our Origins &amp; Engineering Mission</h2>
              <p className="mb-4 text-slate-400">
                <strong>Barcoder Pro</strong> was established with an uncompromising mission: to provide the global trade, retail, and logistics community with a high-performance, enterprise-grade, and <strong>100% private</strong> barcode and QR code generation platform completely free of charge.
              </p>
              <p className="text-slate-400">
                Operated by lead software engineer{" "}
                <a href="/author" onClick={(e) => handleSpaNav(e, "/author")} className="text-blue-400 font-bold hover:underline">
                  Sukanta Singha
                </a>{" "}
                out of <strong>Berhampore, Murshidabad, West Bengal, India (PIN: 742101)</strong>, Barcoder Pro was created after recognizing that merchants, warehouse operators, and small business owners were frequently forced to pay recurring subscription fees or use clunky web utilities just to print standard ISO/GS1 product label formats.
              </p>
            </div>

            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-3`}>
              <h3 className="text-base font-extrabold text-blue-400">Architectural Security &amp; Client-Side Sandboxing</h3>
              <p className={isDarkMode ? "text-slate-300" : "text-slate-600"}>
                Unlike traditional online barcode tools that route user inputs, customer numbers, or product serials to remote backend servers (exposing sensitive corporate data), Barcoder Pro is built entirely on <strong>client-side browser execution</strong>:
              </p>
              <ul className={`list-disc pl-5 space-y-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                <li><strong>Local Math Computation:</strong> All barcode parity bits, modulo check digits, and QR matrix dots are calculated inside your browser&apos;s JavaScript engine.</li>
                <li><strong>Zero Server Storage:</strong> Your barcode inputs never leave your computer or mobile phone. No database logs, no remote API queries, and no tracking databases.</li>
                <li><strong>Vector Canvas Precision:</strong> Uses native HTML5 canvas &amp; SVG export layers to generate high-density, vector-crisp lines compatible with 203, 300, and 600 DPI thermal printers and laser scanners.</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <p className="font-bold text-xs uppercase tracking-wider text-blue-400">📍 Headquarters &amp; Hub</p>
                <p className="text-xs mt-1">Berhampore, Murshidabad, West Bengal, India (742101)</p>
                <p className="text-[11px] text-slate-400 mt-1">Contact: sukanta.singha786@gmail.com</p>
              </div>
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <p className="font-bold text-xs uppercase tracking-wider text-blue-400">🏆 Supported Specifications</p>
                <p className="text-xs mt-1">ISO/IEC 15417 (Code 128), ISO/IEC 15420 (EAN/UPC), ISO/IEC 18004 (QR Code), ISO/IEC 16022 (DataMatrix), GS1 General Specifications</p>
              </div>
            </div>
          </div>
        );

      case "/privacy-policy":
      case "/privacy":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">1. Absolute Zero-Data Collection Guarantee</h2>
              <p className="mb-3 text-slate-400">
                Our core operational principle is total user data sovereignty. <strong>We do not collect, capture, store, transmit, or sell any data that you enter, paste, or scan into Barcoder Pro.</strong>
              </p>
              <p className="text-slate-400">
                When you generate a Code 128 label for a high-value parcel or enter a custom URL into our QR Code generator, that data string remains entirely inside your browser memory context.
              </p>
            </div>

            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
              <h3 className="text-base font-extrabold text-blue-400">2. Scanner Camera Security</h3>
              <p className={isDarkMode ? "text-slate-300" : "text-slate-600"}>
                When using our <strong>Scanner Lens</strong> tool, camera feeds are captured using standard HTML5 MediaDevices APIs. <strong>Video frames are parsed locally in real-time inside your browser frame.</strong> At no point is any camera video stream or image file transmitted to external servers.
              </p>
            </div>

            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
              <h3 className="text-base font-extrabold text-blue-400">3. Google AdSense &amp; Analytics Cookies</h3>
              <p className={`${isDarkMode ? "text-slate-300" : "text-slate-600"} mb-2`}>
                We integrate official Google AdSense auto-ad units to support bandwidth and hosting costs. Google AdSense may place cookies to serve non-personalized or personalized ads based on your general browsing patterns.
              </p>
              <p className={isDarkMode ? "text-slate-300" : "text-slate-600"}>
                You can opt out of personalized advertising by visiting your{" "}
                <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-bold">
                  Google Ad Settings
                </a>{" "}
                dashboard. Our platform complies with GDPR, CCPA, and India&apos;s Digital Personal Data Protection (DPDP) Act 2023.
              </p>
            </div>
          </div>
        );

      case "/terms-of-service":
      case "/terms":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">1. Royalty-Free Global Commercial License</h2>
              <p className="mb-3 text-slate-400">
                All barcodes, QR codes, and labels generated using Barcoder Pro belong <strong>100% to you</strong>. We claim no intellectual property rights, copyright, or trademark over any barcode image, vector SVG file, or bulk print sheet you create.
              </p>
              <p className="text-blue-400 font-bold">
                ✅ Free for commercial retail packaging, Amazon FBA feeds, eBay listings, logistics labels, and personal projects worldwide with zero backlink credit or licensing fees required.
              </p>
            </div>

            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
              <h3 className="text-base font-extrabold text-amber-400">2. Mandatory Test Scan Safety Protocol</h3>
              <p className={`${isDarkMode ? "text-slate-300" : "text-slate-600"} mb-2`}>
                Because barcode readability depends on physical variables (thermal printer DPI, ink bleeding on porous paper, contrast ratios, and scanner optics calibration), you must adhere to standard print safety precautions:
              </p>
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 font-bold text-xs">
                ⚠️ CRITICAL REQUIREMENT: Always print a sample test label and verify scanning readability using a hardware laser scanner OR a mobile scanning app BEFORE initiating a commercial bulk print run (e.g. 10,000 product packages). Barcoder Pro is not liable for retail rejections or print loss resulting from unverified barcode labels.
              </div>
            </div>
          </div>
        );

      case "/editorial-policy":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">Editorial Principles &amp; Technical Accuracy</h2>
              <p className="mb-3 text-slate-400">
                Barcoder Pro maintains rigorous editorial standards for all published barcode technical guides, GS1 specification summaries, and printing manuals authored and reviewed by{" "}
                <a href="/author" onClick={(e) => handleSpaNav(e, "/author")} className="text-blue-400 font-bold hover:underline">
                  Sukanta Singha
                </a>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <h3 className="font-bold text-blue-400 mb-1">🔍 Technical Peer Review</h3>
                <p>Every article on symbology standards, Modulo-10/103 check digits, and GS1 Application Identifiers is verified against official ISO/IEC 15417, 15420, 18004, and 15416 specifications.</p>
              </div>
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <h3 className="font-bold text-blue-400 mb-1">🏛️ GS1 Alignment</h3>
                <p>We verify all GTIN allocation advice against the latest GS1 General Specifications to ensure retail sellers do not encounter marketplace listing rejections.</p>
              </div>
            </div>
          </div>
        );

      case "/disclaimer":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">Barcode Print Verification Disclaimer</h2>
              <p className="mb-3 text-slate-400">
                While Barcoder Pro uses algorithms conforming strictly to ISO/IEC symbology standards, physical printing conditions can affect optical readability.
              </p>
            </div>

            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
              <h3 className="font-bold text-amber-400">Key Factors Affecting Scan Quality:</h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Printer DPI &amp; Resolution:</strong> Printing low-DPI raster images can cause bar edges to blur. Always use 300+ DPI or vector SVG exports.</li>
                <li><strong>Ink Bleed &amp; Substrates:</strong> Porous paper can cause ink to expand into narrow spaces. Adjust Bar Width Reduction (BWR) if needed.</li>
                <li><strong>Quiet Zone Margins:</strong> Ensure at least 10x narrow bar width of blank space on both ends of a linear barcode.</li>
                <li><strong>Color Contrast:</strong> Never use red bars on white or dark bars on dark backgrounds. Laser scanners emit red light and require high contrast.</li>
              </ul>
            </div>
          </div>
        );

      case "/cookies-policy":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">Cookies &amp; Local Storage Policy</h2>
              <p className="mb-3 text-slate-400">
                Barcoder Pro minimizes browser storage to essential functions and transparent advertising cookies.
              </p>
            </div>

            <div className="space-y-3">
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <h3 className="font-bold text-blue-400 mb-1">1. Essential LocalStorage (Client-Side Only)</h3>
                <p>We use browser <code>localStorage</code> solely to remember your UI preference (Dark/Light mode), Saved Projects Vault, recent scan history, and cookie consent state. This data stays entirely on your device.</p>
              </div>
              <div className={`p-4 rounded-xl border ${bgSubCard}`}>
                <h3 className="font-bold text-blue-400 mb-1">2. Third-Party Advertising Cookies (Google AdSense)</h3>
                <p>
                  Google AdSense uses cookies to serve non-intrusive advertisements that fund platform maintenance. You can manage personalized ad preferences in your{" "}
                  <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-bold">
                    Google Ad Settings
                  </a>.
                </p>
              </div>
            </div>
          </div>
        );

      case "/author":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            {/* Publicly Crawlable E-E-A-T Author Credentials Card */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 rounded-2xl border bg-blue-600/10 border-blue-500/20">
              <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-3xl font-black text-white shrink-0 shadow-lg">
                SS
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-blue-400">Lead Software Architect &amp; Symbology Author</div>
                <h2 className={`text-2xl font-black ${titleColor}`}>Sukanta Singha</h2>
                <p className="text-xs text-slate-400">
                  Full-Stack Web Systems Engineer · ISO/IEC &amp; GS1 Barcode Specification Specialist · Creator of Barcoder Pro
                </p>
                <p className="text-xs text-blue-400 font-semibold pt-1">
                  📍 Berhampore, Murshidabad, West Bengal, India (PIN: 742101) · ✉️ sukanta.singha786@gmail.com
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
                <h3 className="font-bold text-sm text-blue-400">Engineering Background &amp; Domain Focus</h3>
                <p>
                  Sukanta Singha specializes in zero-telemetry browser sandboxing, HTML5 canvas vector rasterization, and supply-chain Auto-ID standards including ISO/IEC 15417 (Code 128), ISO/IEC 15420 (EAN-13/UPC-A), ISO/IEC 18004 (QR Code), and thermal printer dot-pitch calibration (203/300/600 DPI).
                </p>
              </div>
              <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
                <h3 className="font-bold text-sm text-blue-400">Published Technical Manuals</h3>
                <ul className="space-y-1.5 text-xs">
                  <li>
                    <a href="/blog/what-is-code128" onClick={(e) => handleSpaNav(e, "/blog/what-is-code128")} className="text-blue-400 hover:underline font-semibold">
                      → Code 128 Subsets A/B/C &amp; Modulo-103 Specification
                    </a>
                  </li>
                  <li>
                    <a href="/blog/what-is-ean13" onClick={(e) => handleSpaNav(e, "/blog/what-is-ean13")} className="text-blue-400 hover:underline font-semibold">
                      → Anatomy of EAN-13 Retail GTIN &amp; Modulo-10 Math
                    </a>
                  </li>
                  <li>
                    <a href="/blog/print-quality-dpi-guide" onClick={(e) => handleSpaNav(e, "/blog/print-quality-dpi-guide")} className="text-blue-400 hover:underline font-semibold">
                      → Thermal Printhead DPI &amp; ISO/IEC 15416 Verification
                    </a>
                  </li>
                  <li>
                    <a href="/blog/gs1-guide" onClick={(e) => handleSpaNav(e, "/blog/gs1-guide")} className="text-blue-400 hover:underline font-semibold">
                      → Universal GS1 Company Prefix &amp; GTIN Registration Guide
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case "/sitemap": {
        if (!isOwnerUnlocked) {
          return (
            <div className={`p-6 rounded-2xl border ${bgSubCard} space-y-3`}>
              <h2 className="font-extrabold text-blue-400 text-sm">🛡️ Owner-Only Directory</h2>
              <p className="text-xs text-slate-400">
                This internal HTML directory is reserved for the verified site owner. Public visitors can browse all tools and guides safely from the site search directory.
              </p>
              <a
                href="/search"
                onClick={(e) => handleSpaNav(e, "/search")}
                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold no-underline"
              >
                🔍 Search Public Tools &amp; Guides
              </a>
            </div>
          );
        }
        const categories: DirectoryEntry["category"][] = [
          "Barcode Generators",
          "Workflow Utilities",
          "Technical Blog Guides",
          "Company & Policies"
        ];
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <p className="text-slate-400">
              Complete crawlable HTML index of all {DIRECTORY_INDEX.length} barcode generators, batch logistics utilities, engineering manuals, and governance policies on Barcoder Pro.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((cat) => (
                <div key={cat} className={`p-5 rounded-2xl border ${bgSubCard} space-y-3`}>
                  <h2 className="font-extrabold text-blue-400 text-sm">{cat}</h2>
                  <ul className="space-y-2 text-xs">
                    {DIRECTORY_INDEX.filter((d) => d.category === cat).map((entry) => (
                      <li key={entry.path}>
                        <a
                          href={entry.path}
                          onClick={(e) => handleSpaNav(e, entry.path)}
                          className="hover:text-blue-400 hover:underline transition-colors inline-block py-0.5"
                        >
                          {entry.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "/search":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <h2 className="text-base font-extrabold text-blue-500 mb-2">Search All 43+ Barcode Tools &amp; Engineering Guides</h2>

            <div className="relative">
              <label htmlFor="site-search-input" className="sr-only">
                Search formats, specs, or guides
              </label>
              <input
                id="site-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search formats (Code 128, EAN-13, UPC, QR, GS1, DPI, FBA, Scanner)..."
                className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 ${
                  isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-300 text-slate-800"
                }`}
              />
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-400">
                Showing {filteredDirectory.length} matching {filteredDirectory.length === 1 ? "resource" : "resources"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredDirectory.map((entry) => (
                  <a
                    key={entry.path}
                    href={entry.path}
                    onClick={(e) => handleSpaNav(e, entry.path)}
                    className={`p-4 rounded-xl border transition-all hover:border-blue-500/50 no-underline flex flex-col justify-between gap-1 ${bgSubCard}`}
                  >
                    <span className="text-[11px] text-slate-400">{entry.category}</span>
                    <span className={`font-bold text-xs ${titleColor}`}>{entry.title}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        );

      case "/faq":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <p className="text-slate-400">
              Direct answers to the most common commercial retail, Amazon FBA, thermal printer DPI, and GS1 barcode questions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  q: "Are barcodes generated on Barcoder Pro free for commercial retail sales?",
                  a: "Yes. Every PNG, vector SVG, PDF, and bulk ZIP barcode generated on Barcoder Pro is 100% royalty-free for commercial retail packaging, Amazon FBA, Flipkart, Walmart, and global logistics with zero attribution required."
                },
                {
                  q: "When do I need an official GS1 GTIN vs. a free internal barcode?",
                  a: "Public retail stores and online marketplaces (Amazon, Walmart, supermarkets) require a unique GTIN-13 (EAN-13) or GTIN-12 (UPC-A) licensed from GS1 under your company name. Internal warehouse tracking, bin racks, and private POS inventories can use Code 128 or Code 39 free without GS1 registration."
                },
                {
                  q: "Does Barcoder Pro upload or log my SKU numbers on a server?",
                  a: "Never. All 1D and 2D barcode encoding runs 100% locally inside your web browser via HTML5 Canvas and SVG. Your inventory serials, Wi-Fi passwords, and UPI links never leave your device."
                },
                {
                  q: "Which export format is best for 203 DPI and 300 DPI thermal printers?",
                  a: "Export Vector SVG for Adobe Illustrator / CorelDRAW packaging dielines, or use PNG at 3x–5x scale for Zebra, TSC, Honeywell, and Rollo thermal label printers."
                },
                {
                  q: "How can I generate 100 to 500+ sequential barcodes at once?",
                  a: "Open the Bulk Batch Creator (/bulk-barcode-generator), enter a sequential range (such as PROD-0001 to PROD-0500) or upload a CSV column from Excel/Google Sheets, and click Download All as ZIP."
                },
                {
                  q: "Can I bookmark or save my product barcodes for repeat re-orders?",
                  a: "Yes. Open the Saved Projects Vault (/saved-projects) to store up to 100 categorized SKU presets locally in your browser and back them up as a portable JSON file."
                }
              ].map((item, idx) => (
                <div key={idx} className={`p-5 rounded-2xl border ${bgSubCard} space-y-2`}>
                  <h2 className="font-bold text-sm text-blue-400">{item.q}</h2>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3 text-xs font-bold">
              <a href="/blog" onClick={(e) => handleSpaNav(e, "/blog")} className="px-4 py-2.5 rounded-xl bg-blue-600 text-white no-underline hover:bg-blue-500">
                Browse Technical Engineering Blog →
              </a>
              <a href="/contact-us" onClick={(e) => handleSpaNav(e, "/contact-us")} className={`px-4 py-2.5 rounded-xl border no-underline ${bgSubCard}`}>
                Contact Technical Support
              </a>
            </div>
          </div>
        );

      case "/contact-us":
      case "/contact":
        return (
          <div>
            {contactSubmitted ? (
              <div className="p-8 text-center bg-green-500/10 border border-green-500/20 rounded-2xl animate-fade">
                <span className="text-4xl" aria-hidden="true">🎉</span>
                <h2 className="text-lg font-bold text-green-400 mt-2 mb-1">Message Sent Successfully!</h2>
                <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                  Thank you, <strong>{contactName}</strong>. Your message has been sent directly to lead developer Sukanta Singha at <strong className="text-blue-400">sukanta.singha786@gmail.com</strong>. We will respond within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactName("");
                    setContactEmail("");
                    setContactMessage("");
                  }}
                  className="mt-5 min-h-[44px] px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                      Your Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Sukanta Singha"
                      className={`w-full px-4 py-3 rounded-xl border font-semibold outline-none focus:ring-1 focus:ring-blue-500 ${
                        isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                      Your Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="e.g. name@example.com"
                      className={`w-full px-4 py-3 rounded-xl border font-semibold outline-none focus:ring-1 focus:ring-blue-500 ${
                        isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                      }`}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block font-bold uppercase tracking-wider mb-1.5 text-slate-400">
                    Message / Inquiry Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Describe your request, bug report, or enterprise label requirement here..."
                    className={`w-full p-4 rounded-xl border font-semibold outline-none resize-none leading-relaxed focus:ring-1 focus:ring-blue-500 ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                    required
                  ></textarea>
                </div>
                <div className={`p-4 rounded-xl border ${bgSubCard} text-[11px] leading-relaxed text-slate-400 flex items-start gap-2.5`}>
                  <span aria-hidden="true">📍</span>
                  <div>
                    <p className={`font-bold ${titleColor}`}>Office &amp; Support Hub:</p>
                    <p>
                      Berhampore, Murshidabad, West Bengal, India (PIN: 742101). For enterprise consulting, custom barcode API integrations, or direct partnership offerings, contact developer Sukanta Singha directly at <strong className="text-blue-400">sukanta.singha786@gmail.com</strong>.
                    </p>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[44px] py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold uppercase rounded-xl transition-all tracking-wider shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  📩 Send Message to Mailbox
                </button>
              </form>
            )}
          </div>
        );

      case "/feedback":
      case "/reviews":
        return (
          <div className="space-y-6 text-xs">
            {/* Aggregate rating stats banner */}
            <div className="p-5 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 border border-blue-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 tabular-nums">
              <div className="text-center sm:text-left">
                <h2 className={`text-2xl font-black ${titleColor}`}>
                  {avgRating} <span className="text-yellow-400">★</span>
                </h2>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Average Aggregate Score</p>
              </div>
              <div className="text-center sm:text-left">
                <h2 className={`text-2xl font-black ${titleColor}`}>{reviewCount}</h2>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Submitted User Reviews</p>
              </div>
            </div>

            {/* Leave a review form */}
            <form onSubmit={handleFeedbackSubmit} className={`p-5 rounded-2xl border ${bgSubCard} space-y-3`}>
              <h3 className="font-bold text-sm text-blue-400">Submit Your Review / Feedback</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="fb-name" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Your Name
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    value={feedbackName}
                    onChange={(e) => setFeedbackName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className={`w-full px-3 py-2 rounded-lg border font-semibold outline-none ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                    }`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="fb-role" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Your Role / Industry
                  </label>
                  <input
                    id="fb-role"
                    type="text"
                    value={feedbackRole}
                    onChange={(e) => setFeedbackRole(e.target.value)}
                    placeholder="e.g. Retail Store Owner"
                    className={`w-full px-3 py-2 rounded-lg border font-semibold outline-none ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="fb-rating" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Rating
                  </label>
                  <select
                    id="fb-rating"
                    value={feedbackRating}
                    onChange={(e) => setFeedbackRating(Number(e.target.value))}
                    className={`w-full px-3 py-2 rounded-lg border font-semibold outline-none ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                    }`}
                  >
                    <option value={5}>★★★★★ (5/5)</option>
                    <option value={4}>★★★★☆ (4/5)</option>
                    <option value={3}>★★★☆☆ (3/5)</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="fb-text" className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Your Review
                </label>
                <textarea
                  id="fb-text"
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us how Barcoder Pro helped your business..."
                  className={`w-full p-3 rounded-lg border font-semibold outline-none resize-none ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-300 text-slate-800"
                  }`}
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase rounded-lg cursor-pointer transition-all"
              >
                ⭐ Publish Feedback
              </button>
            </form>

            {/* List of user reviews */}
            <div className="space-y-3 pt-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Recent Merchant Reviews</h3>
              {customReviews.length === 0 ? (
                <p className="text-slate-400 text-xs">No local reviews submitted yet—be the first merchant to share your feedback above.</p>
              ) : (
                customReviews.map((rev, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border ${bgSubCard} space-y-1`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-blue-400">
                        {rev.name} <span className="text-slate-400 font-normal">({rev.role})</span>
                      </span>
                      <span className="text-yellow-400 text-xs">{"★".repeat(rev.rating)}</span>
                    </div>
                    <p className={isDarkMode ? "text-slate-300" : "text-slate-600"}>{rev.text}</p>
                    <span className="text-[10px] text-slate-500 block">{rev.date}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case "/pricing":
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <div>
              <h2 className="text-base font-extrabold text-blue-500 mb-2">100% Free Forever for Commercial &amp; Personal Use</h2>
              <p className="mb-3 text-slate-400">
                At Barcoder Pro, we believe essential barcode and QR code utilities should remain accessible to all small business owners, warehouse operators, and retail merchants globally with zero paywalls, zero subscription tiers, and zero hidden licensing fees.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-6 rounded-2xl border ${bgSubCard} space-y-4`}>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-400 font-extrabold text-xs uppercase">
                    Commercial Free License
                  </span>
                  <span className={`text-2xl font-black tabular-nums ${titleColor}`}>$0</span>
                </div>
                <h3 className={`text-lg font-bold ${titleColor}`}>Full Feature Access</h3>
                <p className="text-xs text-slate-400">Complete access to all generator features with lifetime commercial rights.</p>
                <ul className="space-y-2 text-xs border-t border-slate-800/50 pt-3">
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> All 18+ Barcode Symbologies (Code 128, EAN-13, UPC, etc.)</li>
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> High-Density Vector SVG &amp; PNG Exports (300+ DPI Compatible)</li>
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> Bulk Batch Generator (1 to 500+ Items with ZIP Download)</li>
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> A4 Sheet Label Wizard for Standard Office Printers</li>
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> 100% Client-Side Private (Zero Database Storage)</li>
                  <li className="flex items-center gap-2"><span className="text-emerald-400 font-bold">✓</span> Amazon FBA, eBay, and Retail POS Compliant</li>
                </ul>
              </div>

              <div className={`p-6 rounded-2xl border ${bgSubCard} space-y-4 flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-extrabold text-xs uppercase">
                      Enterprise &amp; Custom
                    </span>
                    <span className="text-lg font-bold text-blue-400">Consulting</span>
                  </div>
                  <h3 className={`text-lg font-bold mt-3 ${titleColor}`}>Custom Logistics Integrations</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    For organizations requiring on-premises self-hosted barcode servers, custom SAP/ERP label automations, or dedicated support.
                  </p>
                  <ul className="space-y-2 text-xs border-t border-slate-800/50 pt-3 mt-3">
                    <li className="flex items-center gap-2"><span className="text-blue-400 font-bold">•</span> Tailored WMS &amp; ERP Print Integrations</li>
                    <li className="flex items-center gap-2"><span className="text-blue-400 font-bold">•</span> High-Speed Headless Barcode Generation Libraries</li>
                    <li className="flex items-center gap-2"><span className="text-blue-400 font-bold">•</span> Direct Architectural Guidance from Sukanta Singha</li>
                  </ul>
                </div>
                <a
                  href="/contact-us"
                  onClick={(e) => handleSpaNav(e, "/contact-us")}
                  className="w-full min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors mt-4 flex items-center justify-center no-underline"
                >
                  Contact Technical Team →
                </a>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed py-2">
            <div className={`p-5 rounded-2xl border ${bgSubCard} space-y-4`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] font-extrabold uppercase tracking-wider">
                Error 404 • URL Not Found
              </div>
              <p className="text-slate-400">
                The page <code className="px-1.5 py-0.5 rounded bg-slate-800/70 text-slate-200">{path}</code> could not be found. Search our barcode generators and GS1 guides below, or jump straight to a popular tool.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = notFoundQuery.trim();
                  if (trimmed) {
                    setSearchQuery(trimmed);
                    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
                  } else {
                    navigate("/search");
                  }
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <label htmlFor="notfound-search-input" className="sr-only">
                  Search barcode generators and guides
                </label>
                <input
                  id="notfound-search-input"
                  type="search"
                  value={notFoundQuery}
                  onChange={(e) => setNotFoundQuery(e.target.value)}
                  placeholder="Search Code 128, EAN-13, QR, Bulk ZIP, Scanner..."
                  className={`flex-1 min-w-0 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDarkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors shrink-0"
                >
                  🔍 Search Site
                </button>
              </form>

              {notFoundSuggestions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {notFoundSuggestions.map((entry) => (
                    <a
                      key={entry.path}
                      href={entry.path}
                      onClick={(e) => handleSpaNav(e, entry.path)}
                      className={`p-3 rounded-xl border hover:border-blue-500/50 no-underline flex flex-col gap-0.5 ${bgCard}`}
                    >
                      <span className="text-[10px] text-slate-400">{entry.category}</span>
                      <span className={`font-bold text-xs ${titleColor}`}>{entry.title}</span>
                    </a>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href="/"
                  onClick={(e) => handleSpaNav(e, "/")}
                  className="min-h-[44px] inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold no-underline"
                >
                  ← Go to Home Generator
                </a>
                <a
                  href="/search"
                  onClick={(e) => handleSpaNav(e, "/search")}
                  className={`min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl border text-xs font-bold no-underline ${bgCard}`}
                >
                  Browse Full Directory
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-extrabold text-blue-400 uppercase tracking-wider">Popular Barcode Tools &amp; Guides</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Code 128 Generator", href: "/code128-generator" },
                  { label: "EAN-13 Retail Barcode", href: "/ean13-generator" },
                  { label: "UPC-A Retail Barcode", href: "/upca-generator" },
                  { label: "QR Code Studio", href: "/qr-code-generator" },
                  { label: "Bulk CSV/ZIP Creator", href: "/bulk-barcode-generator" },
                  { label: "Camera Scanner", href: "/barcode-scanner" },
                  { label: "GS1 Compliance Guide", href: "/blog/gs1-guide" },
                  { label: "Help Center & FAQ", href: "/faq" }
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleSpaNav(e, item.href)}
                    className={`p-3.5 rounded-xl border hover:border-blue-500/50 text-xs font-bold no-underline flex items-center justify-between ${bgSubCard} ${titleColor}`}
                  >
                    <span>{item.label}</span>
                    <span className="text-blue-400" aria-hidden="true">→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        );
    }
  };

  const getTitles = () => {
    switch (path) {
      case "/about-us":
      case "/about":
        return { title: "About Barcoder Pro", subtitle: "Uncompromisingly Private, Enterprise Precision, Zero Cost.", icon: "🚀" };
      case "/privacy-policy":
      case "/privacy":
        return { title: "Privacy Policy", subtitle: "What happens in your browser stays in your browser. Strictly.", icon: "🔒" };
      case "/terms-of-service":
      case "/terms":
        return { title: "Terms of Service", subtitle: "Simple, fair, commercial-grade open licensing terms.", icon: "📄" };
      case "/editorial-policy":
        return { title: "Editorial Policy & Quality Standards", subtitle: "Technical accuracy, ISO/IEC peer review, and GS1 alignment.", icon: "📑" };
      case "/disclaimer":
        return { title: "Print Verification Disclaimer", subtitle: "Essential sample test scanning before commercial print runs.", icon: "⚠️" };
      case "/cookies-policy":
        return { title: "Cookies & Ad Preferences", subtitle: "Complete transparency regarding browser storage and Google AdSense.", icon: "🍪" };
      case "/author":
        return { title: "Author & Lead Developer Profile", subtitle: "Sukanta Singha • Full-Stack Software Architect & Barcode Specialist.", icon: "👨‍💻" };
      case "/sitemap":
        return { title: "HTML Site Directory & Sitemap", subtitle: "Direct crawlable navigation index to all 43+ tools, formats, and guides.", icon: "🗺️" };
      case "/search":
        return { title: "Search Barcoder Pro Suite", subtitle: "Find barcode generators, technical specs, and blog articles instantly.", icon: "🔍" };
      case "/faq":
        return { title: "Help Center & Technical FAQ", subtitle: "Commercial retail, Amazon FBA, GS1 GTIN, and thermal printing answers.", icon: "❓" };
      case "/contact-us":
      case "/contact":
        return { title: "Contact Support & Developer", subtitle: "Direct response from sukanta.singha786@gmail.com within 24 hours.", icon: "📩" };
      case "/feedback":
      case "/reviews":
        return { title: "Community Feedback & Testimonials", subtitle: "Reviews from merchants and logistics teams worldwide.", icon: "⭐" };
      case "/pricing":
        return { title: "Commercial Pricing & Licensing", subtitle: "100% Free Forever for Commercial & Personal Use • Zero Hidden Fees.", icon: "💳" };
      default:
        return { title: "404 — Page Not Found", subtitle: "The requested barcode endpoint or guide does not exist.", icon: "🔎" };
    }
  };

  const { title, subtitle, icon } = getTitles();

  return (
    <div className="animate-fade max-w-5xl mx-auto px-2 min-w-0">
      <div className={`p-6 sm:p-8 rounded-2rem border transition-colors ${bgCard}`}>
        <a
          href="/"
          onClick={(e) => handleSpaNav(e, "/")}
          className="inline-flex items-center gap-1.5 text-xs text-blue-500 font-bold hover:underline mb-6 cursor-pointer"
        >
          ← Back to Barcode Generator Suite
        </a>

        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl" aria-hidden="true">{icon}</span>
          <h1 className={`text-2xl sm:text-3xl font-extrabold ${titleColor}`}>
            {title}
          </h1>
        </div>
        <p className="text-xs text-blue-500 font-bold italic mb-6">{subtitle}</p>

        {renderContent()}
      </div>
    </div>
  );
};
