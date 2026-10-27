import React, { useEffect } from "react";

export interface SEOHeadProps {
  currentPath: string;
}

interface RouteMetadata {
  title: string;
  description: string;
  type?: "website" | "article";
  category?: string;
}

const ROUTE_SEO_MAP: Record<string, RouteMetadata> = {
  "/": {
    title: "Free Barcode & QR Code Generator Online - Barcoder Pro",
    description: "Generate 18+ commercial barcodes (Code 128, EAN-13, UPC-A) and custom QR codes instantly. 100% free, offline-ready, and private in your browser.",
    type: "website",
    category: "BusinessApplication"
  },
  "/code128-generator": {
    title: "Free Code 128 Barcode Generator Online - Barcoder Pro",
    description: "Generate high-density Code 128 shipping and SKU barcodes instantly. Free vector SVG, PDF, and PNG export with zero server tracking.",
    type: "website",
    category: "UtilityApplication"
  },
  "/code39-generator": {
    title: "Free Code 39 Industrial Barcode Generator - Barcoder Pro",
    description: "Generate standard Code 39 industrial barcodes for defense, automotive, and warehouse asset tracking in crisp SVG and PNG.",
    type: "website",
    category: "UtilityApplication"
  },
  "/code93-generator": {
    title: "Free Code 93 High-Density Barcode Generator - Barcoder Pro",
    description: "Create compact, dual-checksum Code 93 logistics and electronic component barcodes online with instant vector SVG download.",
    type: "website",
    category: "UtilityApplication"
  },
  "/ean13-generator": {
    title: "Free EAN-13 Retail Barcode Generator Online - Barcoder Pro",
    description: "Generate GS1-compliant 13-digit EAN-13 product barcodes with automatic checksum calculation for global retail and Amazon FBA.",
    type: "website",
    category: "BusinessApplication"
  },
  "/ean8-generator": {
    title: "Free EAN-8 Compact Retail Barcode Generator - Barcoder Pro",
    description: "Create 8-digit EAN-8 product barcodes designed for small consumer packaging, cosmetics, and confectionery items instantly.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upca-generator": {
    title: "Free UPC-A Retail Barcode Generator - Barcoder Pro",
    description: "Create 12-digit USA and Canada retail POS barcodes with our instant UPC-A barcode generator in high-resolution PNG and SVG.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upc-generator": {
    title: "Free UPC-A Retail Barcode Generator - Barcoder Pro",
    description: "Create 12-digit USA and Canada retail POS barcodes with our instant UPC-A barcode generator in high-resolution PNG and SVG.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upce-generator": {
    title: "Free UPC-E Zero-Suppressed Barcode Generator - Barcoder Pro",
    description: "Generate compact UPC-E retail barcodes for small North American consumer packages with automatic checksum formatting.",
    type: "website",
    category: "BusinessApplication"
  },
  "/itf-generator": {
    title: "Free ITF-14 & Interleaved 2 of 5 Generator - Barcoder Pro",
    description: "Generate Interleaved 2 of 5 (ITF) corrugated carton and master case shipping barcodes ready for warehouse laser scanners.",
    type: "website",
    category: "BusinessApplication"
  },
  "/msi-generator": {
    title: "Free MSI Plessey Inventory Barcode Generator - Barcoder Pro",
    description: "Create MSI Plessey barcodes for supermarket shelf tags, warehouse bins, and library storage inventory systems.",
    type: "website",
    category: "UtilityApplication"
  },
  "/pharmacode-generator": {
    title: "Free Pharmacode Pharmaceutical Barcode Maker - Barcoder Pro",
    description: "Generate Laetus Pharmacode binary control barcodes for pharmaceutical packaging verification and automated packing lines.",
    type: "website",
    category: "BusinessApplication"
  },
  "/codabar-generator": {
    title: "Free Codabar Library & Blood Bank Generator - Barcoder Pro",
    description: "Create discrete self-checking Codabar barcodes for clinical laboratories, blood banks, libraries, and express airbills.",
    type: "website",
    category: "UtilityApplication"
  },
  "/gs1-barcode-generator": {
    title: "Free GS1-128 Supply Chain Barcode Maker - Barcoder Pro",
    description: "Generate compliant GS1-128 pallet, SSCC, batch, and expiration logistics barcodes for global supply chain operations.",
    type: "website",
    category: "BusinessApplication"
  },
  "/isbn-generator": {
    title: "Free ISBN Book Barcode Generator Online - Barcoder Pro",
    description: "Create print-ready Bookland EAN-13 ISBN barcodes for authors, independent book publishers, and academic journals.",
    type: "website",
    category: "BusinessApplication"
  },
  "/postnet-generator": {
    title: "Free POSTNET Postal Mail Barcode Generator - Barcoder Pro",
    description: "Generate automated postal routing POSTNET ZIP code barcodes for bulk commercial mailings and envelopes.",
    type: "website",
    category: "UtilityApplication"
  },
  "/qr-code-generator": {
    title: "Free QR Code Generator (Logo, Wi-Fi, UPI) - Barcoder Pro",
    description: "Create custom QR codes for URLs, Wi-Fi login, UPI payments, WhatsApp chat, and vCards with center logo branding.",
    type: "website",
    category: "MarketingApplication"
  },
  "/pdf417-generator": {
    title: "Free PDF417 2D Transport Barcode Generator - Barcoder Pro",
    description: "Create stacked 2D PDF417 barcodes for boarding passes, identification cards, shipping manifests, and government forms.",
    type: "website",
    category: "UtilityApplication"
  },
  "/datamatrix-generator": {
    title: "Free DataMatrix 2D Micro Barcode Generator - Barcoder Pro",
    description: "Generate high-density ISO ECC 200 DataMatrix 2D codes for surgical instruments, microelectronics, and UDI labels.",
    type: "website",
    category: "BusinessApplication"
  },
  "/aztec-generator": {
    title: "Free Aztec 2D Transit & Ticket Barcode Maker - Barcoder Pro",
    description: "Generate compact Aztec 2D matrix codes requiring zero quiet zone—ideal for rail tickets, airline passes, and mobile screens.",
    type: "website",
    category: "UtilityApplication"
  },
  "/barcode-scanner": {
    title: "Free Online Camera Barcode & QR Scanner - Barcoder Pro",
    description: "Scan and decode 1D barcodes and 2D QR codes directly from your phone camera or image files locally with 100% privacy.",
    type: "website",
    category: "UtilityApplication"
  },
  "/bulk-barcode-generator": {
    title: "Free Bulk Barcode & QR Batch ZIP Creator - Barcoder Pro",
    description: "Generate hundreds of sequential or CSV barcodes at once and export as a ZIP archive or A4 printable sticker sheets.",
    type: "website",
    category: "BusinessApplication"
  },
  "/saved-projects": {
    title: "Saved Barcode Projects & Favorites Vault - Barcoder Pro",
    description: "Manage, search, favorite, and re-export your saved retail SKU barcodes and branded QR code configurations locally in your browser.",
    type: "website",
    category: "BusinessApplication"
  },
  "/blog": {
    title: "Barcode & GS1 Engineering Guides Blog - Barcoder Pro",
    description: "Technical tutorials on Code 128, EAN-13 checksums, UPC retail standards, thermal printer DPI, and GS1 compliance.",
    type: "website",
    category: "EducationalGuide"
  },
  "/blog/what-is-code128": {
    title: "What is Code 128 Barcode? Industry Guide - Barcoder Pro",
    description: "Complete specification of Code 128 barcodes: character subsets A/B/C, FNC1 packing, and warehouse shipping standards.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/what-is-ean13": {
    title: "What is EAN-13 Barcode? Retail POS Guide - Barcoder Pro",
    description: "Discover the anatomy of international 13-digit EAN product barcodes, GS1 country prefixes, and Modulo-10 checksums.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/what-is-upc": {
    title: "What is UPC Barcode? US Retail Standard - Barcoder Pro",
    description: "Understand 12-digit UPC-A and compact UPC-E retail barcodes, differences with EAN-13, and Amazon FBA label rules.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/barcode-vs-qr-code": {
    title: "1D Linear Barcodes vs 2D QR Codes Guide - Barcoder Pro",
    description: "Technical comparison of 1D linear barcodes and 2D QR matrix codes across storage capacity, laser optics, and error recovery.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/gs1-guide": {
    title: "GS1 Barcode Compliance Step-by-Step Guide - Barcoder Pro",
    description: "Learn how to register GS1 company prefixes, assign GTIN numbers accurately, and print compliant commercial labels.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/ean13-vs-code128": {
    title: "EAN-13 vs Code 128: Which Barcode to Choose? - Barcoder Pro",
    description: "Compare EAN-13 retail checkout barcodes against Code 128 logistics labels to pick the right symbology for your workflow.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/print-quality-dpi-guide": {
    title: "Barcode Thermal Print Quality & DPI Guide - Barcoder Pro",
    description: "Prevent POS scan failures by matching bar width reduction and X-dimensions to 203, 300, and 600 DPI thermal printers.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/barcode-scanner-app-guide": {
    title: "Camera Barcode Scanning Optics & Best Practices - Barcoder Pro",
    description: "Optimize lighting, contrast ratios, quiet zones, and focal distance for fast mobile and industrial camera decoding.",
    type: "article",
    category: "EducationalGuide"
  },
  "/pricing": {
    title: "Free Commercial Licensing & Plans - Barcoder Pro",
    description: "Barcoder Pro is 100% free for commercial retail, Amazon FBA, and warehouse logistics with zero watermarks or royalties.",
    type: "website",
    category: "BusinessApplication"
  },
  "/reviews": {
    title: "Verified Merchant Reviews & Ratings - Barcoder Pro",
    description: "Read verified feedback from retail shopkeepers, Amazon FBA sellers, and warehouse operators using Barcoder Pro daily.",
    type: "website",
    category: "BusinessApplication"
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

export const SEOHead: React.FC<SEOHeadProps> = ({ currentPath }) => {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const meta = ROUTE_SEO_MAP[currentPath] || {
      title: "Free Barcode & QR Code Generator Online - Barcoder Pro",
      description: "Generate professional barcodes (Code 128, EAN, UPC) and QR codes instantly. Fast, private, and free barcode maker tool for retail, logistics, and inventory.",
      type: "website",
      category: "BusinessApplication"
    };

    const origin = window.location.origin || "https://barcoderpro-zeta.vercel.app";
    const canonicalUrl = `${origin}${currentPath === "/" ? "/" : currentPath}`;
    const socialImageUrl = `${origin}/og-image.png`;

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
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", socialImageUrl);

    let dynamicLdJsonScript = document.getElementById("barcoder-dynamic-ldjson");
    if (!dynamicLdJsonScript) {
      dynamicLdJsonScript = document.createElement("script");
      dynamicLdJsonScript.id = "barcoder-dynamic-ldjson";
      dynamicLdJsonScript.setAttribute("type", "application/ld+json");
      document.head.appendChild(dynamicLdJsonScript);
    }

    const isBlog = currentPath.startsWith("/blog/");
    const jsonLdData = isBlog
      ? {
          "@context": "https://schema.org",
          "@type": "TechArticle",
          "headline": meta.title,
          "description": meta.description,
          "url": canonicalUrl,
          "image": socialImageUrl,
          "datePublished": "2026-01-15T08:00:00+00:00",
          "dateModified": "2026-10-27T08:00:00+00:00",
          "author": {
            "@type": "Person",
            "name": "Sukanta Singha",
            "url": `${origin}/author`
          },
          "publisher": {
            "@type": "Organization",
            "name": "Barcoder Pro",
            "logo": {
              "@type": "ImageObject",
              "url": `${origin}/pwa-512x512.png`
            }
          }
        }
      : {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": meta.title.split(" - ")[0],
          "alternateName": "Barcoder Pro",
          "url": canonicalUrl,
          "description": meta.description,
          "applicationCategory": meta.category || "BusinessApplication",
          "operatingSystem": "All",
          "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        };

    dynamicLdJsonScript.textContent = JSON.stringify(jsonLdData);
  }, [currentPath]);

  return null;
};
