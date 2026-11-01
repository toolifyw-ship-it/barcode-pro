import React, { useEffect } from "react";
import { getBaseUrl } from "../lib/urlHelper";
import { getSymbologySeoSpec } from "../lib/symbologySeoSpecs";

export interface SEOHeadProps {
  currentPath: string;
}

interface RouteMetadata {
  title: string;
  description: string;
  type?: "website" | "article";
  category?: string;
  breadcrumbLabel?: string;
  canonicalPath?: string;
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
    title: "Complete HTML Sitemap & Tool Directory - Barcoder Pro",
    description:
      "Browse all 43+ indexable endpoints on Barcoder Pro: 18 barcode symbology generators, bulk CSV/ZIP tools, camera scanner, GS1 guides, and governance pages.",
    type: "website",
    category: "CollectionPage",
    breadcrumbLabel: "HTML Sitemap"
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
  }
};

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLinkTag(rel: string, href: string) {
  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
}

const AI_REFERRER_DOMAINS = [
  "chatgpt.com",
  "openai.com",
  "perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "you.com",
  "phind.com"
];

export const SEOHead: React.FC<SEOHeadProps> = ({ currentPath }) => {
  // Passive AI Search Analytics (100% Real Referrer Detection — Zero Fake Metrics)
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    try {
      const ref = (document.referrer || "").toLowerCase();
      if (!ref) return;
      const matchedSource = AI_REFERRER_DOMAINS.find((d) => ref.includes(d));
      if (matchedSource && !sessionStorage.getItem("barcoder_ai_ref_logged")) {
        sessionStorage.setItem("barcoder_ai_ref_logged", "1");
        const existingRaw = localStorage.getItem("barcoderProAiReferrals");
        const parsed: Record<string, number> = existingRaw ? JSON.parse(existingRaw) : {};
        parsed[matchedSource] = (parsed[matchedSource] || 0) + 1;
        localStorage.setItem("barcoderProAiReferrals", JSON.stringify(parsed));
      }
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const normalizedPath =
      currentPath.length > 1 && currentPath.endsWith("/")
        ? currentPath.slice(0, -1)
        : currentPath || "/";

    const meta = ROUTE_SEO_MAP[normalizedPath] || {
      title: "Free Barcode & QR Code Generator Online - Barcoder Pro",
      description:
        "Generate 18+ commercial barcodes (Code 128, EAN-13, UPC-A) and custom QR codes online free with zero tracking, vector SVG export, bulk ZIP & camera scanner.",
      type: "website",
      category: "BusinessApplication",
      breadcrumbLabel: "Barcode Generator"
    };

    const effectiveCanonicalPath = meta.canonicalPath || normalizedPath;
    const origin = getBaseUrl();
    const canonicalUrl = `${origin}${effectiveCanonicalPath === "/" ? "/" : effectiveCanonicalPath}`;
    const socialImageUrl = `${origin}/og-image.png`;
    const twitterImageUrl = `${origin}/twitter-card.png`;
    const homeUrl = `${origin}/`;

    document.title = meta.title;
    setMetaTag('meta[name="description"]', "name", "description", meta.description);
    setLinkTag("canonical", canonicalUrl);

    setMetaTag('meta[property="og:title"]', "property", "og:title", meta.title);
    setMetaTag('meta[property="og:description"]', "property", "og:description", meta.description);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:type"]', "property", "og:type", meta.type || "website");
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", "Barcoder Pro");
    setMetaTag('meta[property="og:image"]', "property", "og:image", socialImageUrl);

    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", meta.description);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", twitterImageUrl);

    let dynamicLdJsonScript = document.getElementById("barcoder-dynamic-ldjson");
    if (!dynamicLdJsonScript) {
      dynamicLdJsonScript = document.createElement("script");
      dynamicLdJsonScript.id = "barcoder-dynamic-ldjson";
      dynamicLdJsonScript.setAttribute("type", "application/ld+json");
      document.head.appendChild(dynamicLdJsonScript);
    }

    const isBlogArticle = effectiveCanonicalPath.startsWith("/blog/");
    const symbologySpec = getSymbologySeoSpec(effectiveCanonicalPath);

    const breadcrumbItems: Array<Record<string, unknown>> = [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: homeUrl
      }
    ];

    if (isBlogArticle) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 2,
        name: "Engineering Blog",
        item: `${origin}/blog`
      });
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 3,
        name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
        item: canonicalUrl
      });
    } else if (effectiveCanonicalPath !== "/") {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 2,
        name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
        item: canonicalUrl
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
          url: `${origin}/pwa-512x512.png`,
          width: 512,
          height: 512
        },
        image: socialImageUrl,
        description:
          "Free, privacy-first online barcode and QR code generator suite for retail POS, Amazon FBA, logistics, and warehouse inventory management.",
        email: "sukanta.singha786@gmail.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Berhampore Town",
          addressLocality: "Berhampore",
          addressRegion: "West Bengal",
          postalCode: "742101",
          addressCountry: "IN"
        },
        founder: {
          "@type": "Person",
          "@id": `${origin}/author#sukanta-singha`,
          name: "Sukanta Singha",
          jobTitle: "Lead Software Engineer & Creator",
          url: `${origin}/author`,
          email: "sukanta.singha786@gmail.com"
        },
        foundingDate: "2024",
        areaServed: "Worldwide"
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
          target: `${origin}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbItems
      }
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
        dateModified: "2026-11-01T08:00:00+00:00",
        inLanguage: "en-US",
        author: { "@id": `${origin}/author#sukanta-singha` },
        publisher: { "@id": `${homeUrl}#organization` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "h2", ".aeo-tldr-box"]
        }
      });
    } else {
      graphNodes.push({
        "@type": "WebApplication",
        "@id": `${canonicalUrl}#webapp`,
        name: meta.title.split(" - ")[0],
        alternateName: "Barcoder Pro",
        url: canonicalUrl,
        description: meta.description,
        applicationCategory: meta.category || "BusinessApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript and HTML5 Canvas.",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD"
        },
        author: { "@id": `${origin}/author#sukanta-singha` },
        publisher: { "@id": `${homeUrl}#organization` },
        featureList:
          "18+ Barcode Symbologies (Code 128, EAN-13, UPC-A, GS1-128, QR Code with Logo, DataMatrix, PDF417, Aztec), Bulk CSV/ZIP Generator, Saved Projects Vault, Camera Barcode Scanner, A4 Sticker Print Layout, 100% Client-Side Offline Privacy",
        potentialAction: {
          "@type": "ViewAction",
          name: "Generate Barcode via Direct Deep-Link",
          target: `${homeUrl}?type={barcode_type}&data={barcode_data}`
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: symbologySpec ? ["h1", "h2", ".aeo-tldr-box"] : ["h1", "h2"]
        }
      });
    }

    // Symbology-specific or FAQPage structured data (1:1 synchronized with visible on-page Q&A)
    if (symbologySpec) {
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: symbologySpec.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      });
    } else if (effectiveCanonicalPath === "/faq") {
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Is Barcoder Pro completely free for commercial retail and Amazon FBA use?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Barcoder Pro is 100% free for personal and commercial retail packaging, Amazon FBA labels, and warehouse logistics with zero watermarks or royalties."
            }
          },
          {
            "@type": "Question",
            name: "Does Barcoder Pro upload or track my product SKU numbers?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Every barcode and QR code is rendered 100% locally inside your browser using HTML5 Canvas and JavaScript. Zero SKU strings or camera frames are uploaded to external servers."
            }
          },
          {
            "@type": "Question",
            name: "Which barcode format should I choose for retail checkout vs shipping cartons?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Use 12-digit UPC-A in the USA/Canada or 13-digit EAN-13 internationally for retail POS checkout (with registered GS1 GTIN digits). Use Code 128 or GS1-128 for alphanumeric warehouse SKUs and shipping cartons."
            }
          }
        ]
      });
    }

    // Rich Results–Compliant HowTo + LearningResource Walkthrough Schema (Replaces invalid HTML VideoObject)
    if (
      effectiveCanonicalPath === "/" ||
      effectiveCanonicalPath.endsWith("-generator") ||
      effectiveCanonicalPath === "/blog" ||
      isBlogArticle
    ) {
      graphNodes.push({
        "@type": "HowTo",
        "@id": `${canonicalUrl}#howto-walkthrough`,
        name: `How to Generate Print-Ready ${
          symbologySpec ? symbologySpec.shortName : "Commercial"
        } Barcodes in Under 60 Seconds`,
        description:
          "Step-by-step interactive workflow covering ISO/GS1 symbology selection, Modulo-10/103 check-digit verification, 300 DPI thermal calibration, and vector SVG or A4 sticker export.",
        image: socialImageUrl,
        totalTime: "PT1M",
        supply: [
          { "@type": "HowToSupply", name: "Product SKU, GS1 GTIN digits, or QR payload" },
          { "@type": "HowToSupply", name: "Thermal label roll or A4 self-adhesive sticker sheet" }
        ],
        tool: [
          { "@type": "HowToTool", name: "Barcoder Pro Client-Side Vector Engine" }
        ],
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Select ISO/GS1 Barcode Symbology",
            text: "Choose EAN-13 or UPC-A for retail POS checkout, Code 128 or GS1-128 for warehouse cartons, or QR/DataMatrix for 2D payloads.",
            url: `${canonicalUrl}#generator`
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Enter Payload & Verify Check Digit",
            text: "Type your SKU or GTIN digits—Barcoder Pro automatically validates Modulo-10 / Modulo-103 checksums in real time.",
            url: `${canonicalUrl}#generator`
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Calibrate Quiet Zone & Thermal DPI",
            text: "Maintain dark bars on a solid white background with full quiet-zone margins matched to 203, 300, or 600 DPI printheads.",
            url: `${canonicalUrl}#educational-guide-hub`
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Export Vector SVG, PNG, ZIP, or A4 Sheet",
            text: "Download lossless vector SVG, 300+ DPI PNG, bulk ZIP archives, or print multi-column A4 sheets at 100% Actual Size.",
            url: `${canonicalUrl}#educational-guide-hub`
          }
        ]
      });
    }

    dynamicLdJsonScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graphNodes
    });
  }, [currentPath]);

  return null;
};
